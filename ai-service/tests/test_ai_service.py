from models.schemas import (
    ComplaintCategoryEnum,
    ComplaintPriorityEnum,
    DuplicateCheckRequest,
    ComplaintItem,
    PriorityPredictionRequest,
    SummarizationRequest,
    HotspotClusterRequest
)
from services.classifier import ImageClassifierService
from services.yolo_detector import YOLODetectorService
from services.duplicate_checker import DuplicateCheckerService
from services.priority_scorer import PriorityScorerService
from services.summarizer import SummarizerService
from services.clustering import ClusteringService

def test_image_classifier():
    classifier = ImageClassifierService()
    res = classifier.classify_image(image_name="pothole_crater_damaged_road.jpg", context_text="Huge hole in the street")
    assert res.predicted_category == ComplaintCategoryEnum.POTHOLE
    assert res.confidence_score > 0.40
    assert len(res.probabilities) == 7
    assert "pothole" in res.explainability_notes.lower()
    print("✓ Image Classifier test passed")

def test_yolo_detector():
    yolo = YOLODetectorService()
    res = yolo.detect_objects(category=ComplaintCategoryEnum.POTHOLE)
    assert res.total_detections >= 1
    assert res.hazard_severity_score > 0.0
    assert len(res.detected_objects[0].box_2d) == 4
    print("✓ YOLO Object Detector test passed")

def test_duplicate_checker():
    dup_service = DuplicateCheckerService()
    req = DuplicateCheckRequest(
        title="Deep dangerous pothole on MG Road",
        description="Massive crater near the Metro pillar 142",
        category=ComplaintCategoryEnum.POTHOLE,
        latitude=12.9716,
        longitude=77.5946,
        existing_complaints=[
            ComplaintItem(
                id="c-1",
                ticket_number="CP-2026-001",
                title="Pothole near metro pillar 142 on MG Road",
                description="Dangerous hole damaging vehicles on main street",
                category=ComplaintCategoryEnum.POTHOLE,
                latitude=12.9718, # ~25 meters away
                longitude=77.5948
            ),
            ComplaintItem(
                id="c-2",
                ticket_number="CP-2026-002",
                title="Streetlight broken in Indiranagar",
                description="Dark lamp pole",
                category=ComplaintCategoryEnum.BROKEN_STREETLIGHT,
                latitude=12.9780, # 1 km away
                longitude=77.6400
            )
        ]
    )
    res = dup_service.check_duplicates(req)
    assert res.is_duplicate_detected is True
    assert res.top_candidates[0].complaint_id == "c-1"
    assert res.top_candidates[0].distance_meters < 50.0
    print("✓ Duplicate Checker test passed")

def test_priority_scorer():
    scorer = PriorityScorerService()
    req = PriorityPredictionRequest(
        category=ComplaintCategoryEnum.WATER_LEAKAGE,
        description="Massive high pressure water pipe burst flooding road near school gate accident danger",
        location_type="school_zone",
        reported_severity=5,
        weather_condition="rain"
    )
    res = scorer.predict_priority(req)
    assert res.predicted_priority == ComplaintPriorityEnum.CRITICAL
    assert res.recommended_sla_hours <= 12
    assert res.urgency_index >= 75.0
    assert len(res.explainable_factors) >= 4
    print("✓ Priority Scorer test passed")

def test_summarizer():
    summarizer = SummarizerService()
    req = SummarizationRequest(
        ticket_number="CP-2026-888",
        title="Overflowing trash bin",
        description="Garbage has accumulated on the walkway and smells terrible for pedestrians",
        category=ComplaintCategoryEnum.GARBAGE_ACCUMULATION,
        address="12th Main Road, Sector 4"
    )
    res = summarizer.summarize(req)
    assert "GARBAGE_ACCUMULATION" in res.brief_summary
    assert "compactor" in res.action_item.lower()
    print("✓ Summarizer test passed")

def test_hotspot_clustering():
    clustering = ClusteringService()
    req = HotspotClusterRequest(
        complaints=[
            ComplaintItem(id="1", ticket_number="T1", title="Leak 1", description="", category=ComplaintCategoryEnum.WATER_LEAKAGE, latitude=12.9710, longitude=77.5940),
            ComplaintItem(id="2", ticket_number="T2", title="Leak 2", description="", category=ComplaintCategoryEnum.WATER_LEAKAGE, latitude=12.9712, longitude=77.5942),
            ComplaintItem(id="3", ticket_number="T3", title="Leak 3", description="", category=ComplaintCategoryEnum.WATER_LEAKAGE, latitude=12.9711, longitude=77.5941),
            ComplaintItem(id="4", ticket_number="T4", title="Far pothole", description="", category=ComplaintCategoryEnum.POTHOLE, latitude=13.0500, longitude=77.7000),
        ],
        eps_km=0.3,
        min_samples=2
    )
    res = clustering.cluster_hotspots(req)
    assert res.total_clusters == 1
    assert res.clusters[0].complaints_count == 3
    assert res.clusters[0].dominant_category == ComplaintCategoryEnum.WATER_LEAKAGE
    print("✓ Hotspot Clustering test passed")

if __name__ == "__main__":
    test_image_classifier()
    test_yolo_detector()
    test_duplicate_checker()
    test_priority_scorer()
    test_summarizer()
    test_hotspot_clustering()
    print("\nAll AI Microservice unit tests passed successfully!")
