from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum

class ComplaintCategoryEnum(str, Enum):
    POTHOLE = "POTHOLE"
    GARBAGE_ACCUMULATION = "GARBAGE_ACCUMULATION"
    WATER_LEAKAGE = "WATER_LEAKAGE"
    BROKEN_STREETLIGHT = "BROKEN_STREETLIGHT"
    DRAINAGE_PROBLEM = "DRAINAGE_PROBLEM"
    DAMAGED_INFRASTRUCTURE = "DAMAGED_INFRASTRUCTURE"
    OTHER = "OTHER"

class ComplaintPriorityEnum(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class ImageClassificationRequest(BaseModel):
    image_url: Optional[str] = None
    image_base64: Optional[str] = None
    image_name: Optional[str] = None
    context_text: Optional[str] = None

class CategoryProbability(BaseModel):
    category: ComplaintCategoryEnum
    probability: float
    description: str

class ImageClassificationResponse(BaseModel):
    model_name: str = "CivicPulse-EfficientNetV2-Civic"
    model_version: str = "v2.4.1"
    predicted_category: ComplaintCategoryEnum
    confidence_score: float
    probabilities: List[CategoryProbability]
    explainability_notes: str
    inference_time_ms: float

class BoundingBox(BaseModel):
    label: str
    confidence: float
    box_2d: List[float] = Field(..., description="[ymin, xmin, ymax, xmax] normalized coordinates")
    area_ratio: float
    severity_assessment: str

class ObjectDetectionResponse(BaseModel):
    model_name: str = "CivicPulse-YOLOv8x-CivicHazard"
    model_version: str = "v8.1.0"
    detected_objects: List[BoundingBox]
    total_detections: int
    hazard_severity_score: float = Field(..., description="Calculated hazard score 0.0 - 1.0 based on defect sizes")
    inference_time_ms: float

class ComplaintItem(BaseModel):
    id: str
    ticket_number: str
    title: str
    description: str
    category: ComplaintCategoryEnum
    latitude: float
    longitude: float
    created_at: Optional[str] = None

class DuplicateCheckRequest(BaseModel):
    title: str
    description: str
    category: ComplaintCategoryEnum
    latitude: float
    longitude: float
    existing_complaints: List[ComplaintItem]
    distance_threshold_meters: float = 75.0
    similarity_threshold: float = 0.68

class DuplicateCandidate(BaseModel):
    complaint_id: str
    ticket_number: str
    title: str
    distance_meters: float
    semantic_similarity: float
    combined_duplicate_score: float
    is_duplicate: bool
    matching_keywords: List[str]

class DuplicateCheckResponse(BaseModel):
    is_duplicate_detected: bool
    highest_match_score: float
    top_candidates: List[DuplicateCandidate]
    recommendation: str

class PriorityPredictionRequest(BaseModel):
    category: ComplaintCategoryEnum
    description: str
    location_type: Optional[str] = "urban_roadway" # highway, market, residential, school_zone
    has_water_hazard: bool = False
    reported_severity: int = Field(default=3, ge=1, le=5)
    affected_citizen_count_estimate: Optional[int] = 10
    weather_condition: Optional[str] = "clear" # rain, storm, night

class PriorityFactor(BaseModel):
    factor_name: str
    weight: float
    contribution: str

class PriorityPredictionResponse(BaseModel):
    model_name: str = "CivicPulse-XGBoost-UrgencyEngine"
    model_version: str = "v3.2.0"
    predicted_priority: ComplaintPriorityEnum
    confidence_score: float
    urgency_index: float = Field(..., description="Normalized 0 to 100 urgency index")
    recommended_sla_hours: int
    explainable_factors: List[PriorityFactor]
    summary_reason: str

class SummarizationRequest(BaseModel):
    ticket_number: str
    title: str
    description: str
    category: ComplaintCategoryEnum
    address: Optional[str] = None
    priority: Optional[ComplaintPriorityEnum] = ComplaintPriorityEnum.MEDIUM

class SummarizationResponse(BaseModel):
    brief_summary: str
    action_item: str
    key_entities: Dict[str, Any]

class HotspotClusterRequest(BaseModel):
    complaints: List[ComplaintItem]
    eps_km: float = 0.5
    min_samples: int = 2

class HotspotCluster(BaseModel):
    cluster_id: int
    center_latitude: float
    center_longitude: float
    complaints_count: int
    dominant_category: ComplaintCategoryEnum
    average_urgency: str
    complaint_ids: List[str]
    suggested_action: str

class HotspotClusterResponse(BaseModel):
    total_clusters: int
    noise_count: int
    clusters: List[HotspotCluster]
