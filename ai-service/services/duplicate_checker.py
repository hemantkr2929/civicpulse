import math
import re
from typing import List, Tuple
from models.schemas import (
    DuplicateCheckRequest,
    DuplicateCheckResponse,
    DuplicateCandidate,
    ComplaintCategoryEnum
)

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in meters between two GPS coordinates."""
    R = 6371000.0 # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(R * c, 2)

def tokenize(text: str) -> set:
    words = re.findall(r'\b[a-z]{3,}\b', text.lower())
    stop_words = {"the", "and", "this", "that", "with", "have", "from", "near", "road", "street", "area"}
    return {w for w in words if w not in stop_words}

def text_similarity(text1: str, text2: str) -> Tuple[float, List[str]]:
    tokens1 = tokenize(text1)
    tokens2 = tokenize(text2)
    if not tokens1 or not tokens2:
        return 0.0, []
    
    intersection = tokens1.intersection(tokens2)
    union = tokens1.union(tokens2)
    jaccard = len(intersection) / len(union)
    
    # Cosine approximation
    denom = math.sqrt(len(tokens1) * len(tokens2))
    cosine_sim = len(intersection) / denom if denom > 0 else 0.0
    
    combined_score = round(0.7 * cosine_sim + 0.3 * jaccard, 3)
    return combined_score, list(intersection)

class DuplicateCheckerService:
    def check_duplicates(self, req: DuplicateCheckRequest) -> DuplicateCheckResponse:
        candidates: List[DuplicateCandidate] = []
        highest_score = 0.0
        is_dup_found = False

        query_full_text = f"{req.title} {req.description}"

        for item in req.existing_complaints:
            # 1. Geographic distance
            dist_m = haversine_distance(req.latitude, req.longitude, item.latitude, item.longitude)
            
            # Distance proximity factor: 1.0 at 0m, drops to 0.0 beyond 200m
            if dist_m <= req.distance_threshold_meters:
                dist_factor = 1.0 - (dist_m / (req.distance_threshold_meters * 1.5))
            else:
                dist_factor = max(0.0, 1.0 - (dist_m / 300.0))

            # 2. Category matching
            category_match = 1.0 if req.category == item.category else 0.2

            # 3. Semantic similarity
            cand_full_text = f"{item.title} {item.description}"
            sim, matching_words = text_similarity(query_full_text, cand_full_text)

            # Combined weighted duplicate score
            # 45% spatial proximity, 35% semantic text match, 20% category match
            combined = round(
                (0.45 * dist_factor) + (0.35 * sim) + (0.20 * category_match),
                3
            )

            # Threshold check: within distance threshold and reasonable semantic match or high text similarity nearby
            is_candidate_dup = (dist_m <= req.distance_threshold_meters and sim >= 0.35) or (dist_m <= 150.0 and sim >= 0.70)

            if combined > highest_score:
                highest_score = combined

            if is_candidate_dup:
                is_dup_found = True

            candidates.append(DuplicateCandidate(
                complaint_id=item.id,
                ticket_number=item.ticket_number,
                title=item.title,
                distance_meters=dist_m,
                semantic_similarity=sim,
                combined_duplicate_score=combined,
                is_duplicate=is_candidate_dup,
                matching_keywords=matching_words
            ))

        candidates.sort(key=lambda x: x.combined_duplicate_score, reverse=True)
        top_candidates = candidates[:5]

        if is_dup_found:
            rec = f"Flagged potential duplicate with Ticket #{top_candidates[0].ticket_number} located {top_candidates[0].distance_meters}m away. Recommend merging or upvoting existing ticket."
        else:
            rec = "No duplicate issues identified within proximity threshold. Safe to register as a novel municipal complaint."

        return DuplicateCheckResponse(
            is_duplicate_detected=is_dup_found,
            highest_match_score=highest_score,
            top_candidates=top_candidates,
            recommendation=rec
        )
