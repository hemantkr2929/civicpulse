from typing import List, Dict
from models.schemas import (
    HotspotClusterRequest,
    HotspotClusterResponse,
    HotspotCluster,
    ComplaintCategoryEnum
)
from services.duplicate_checker import haversine_distance

class ClusteringService:
    def cluster_hotspots(self, req: HotspotClusterRequest) -> HotspotClusterResponse:
        eps_meters = req.eps_km * 1000.0
        min_samples = req.min_samples
        items = req.complaints

        if not items:
            return HotspotClusterResponse(total_clusters=0, noise_count=0, clusters=[])

        visited = set()
        clusters_found: List[List[int]] = []
        noise: List[int] = []

        def get_neighbors(idx: int) -> List[int]:
            origin = items[idx]
            neighbors = []
            for j, candidate in enumerate(items):
                d = haversine_distance(origin.latitude, origin.longitude, candidate.latitude, candidate.longitude)
                if d <= eps_meters:
                    neighbors.append(j)
            return neighbors

        for i in range(len(items)):
            if i in visited:
                continue
            visited.add(i)
            neighbors = get_neighbors(i)

            if len(neighbors) < min_samples:
                noise.append(i)
            else:
                current_cluster = []
                current_cluster.append(i)
                queue = [n for n in neighbors if n != i]

                while queue:
                    neighbor_idx = queue.pop(0)
                    if neighbor_idx not in visited:
                        visited.add(neighbor_idx)
                        sub_neighbors = get_neighbors(neighbor_idx)
                        if len(sub_neighbors) >= min_samples:
                            queue.extend([sn for sn in sub_neighbors if sn not in queue and sn not in visited])
                    
                    if not any(neighbor_idx in cl for cl in clusters_found) and neighbor_idx not in current_cluster:
                        current_cluster.append(neighbor_idx)

                clusters_found.append(current_cluster)

        result_clusters: List[HotspotCluster] = []
        for c_id, member_indices in enumerate(clusters_found, start=1):
            members = [items[idx] for idx in member_indices]
            center_lat = sum(m.latitude for m in members) / len(members)
            center_lon = sum(m.longitude for m in members) / len(members)

            # Determine dominant category
            cat_counts: Dict[ComplaintCategoryEnum, int] = {}
            for m in members:
                cat_counts[m.category] = cat_counts.get(m.category, 0) + 1
            dominant = max(cat_counts.items(), key=lambda x: x[1])[0]

            result_clusters.append(HotspotCluster(
                cluster_id=c_id,
                center_latitude=round(center_lat, 6),
                center_longitude=round(center_lon, 6),
                complaints_count=len(members),
                dominant_category=dominant,
                average_urgency="HIGH" if len(members) >= 4 else "MEDIUM",
                complaint_ids=[m.id for m in members],
                suggested_action=f"High density zone ({len(members)} complaints). Recommend coordinated multi-team municipal overhaul for {dominant.value}."
            ))

        return HotspotClusterResponse(
            total_clusters=len(result_clusters),
            noise_count=len(noise),
            clusters=result_clusters
        )
