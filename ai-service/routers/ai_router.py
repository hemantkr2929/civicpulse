from fastapi import APIRouter, HTTPException, Depends
from models.schemas import (
    ImageClassificationRequest,
    ImageClassificationResponse,
    ObjectDetectionResponse,
    DuplicateCheckRequest,
    DuplicateCheckResponse,
    PriorityPredictionRequest,
    PriorityPredictionResponse,
    SummarizationRequest,
    SummarizationResponse,
    HotspotClusterRequest,
    HotspotClusterResponse,
    ComplaintCategoryEnum
)
from services.classifier import ImageClassifierService
from services.yolo_detector import YOLODetectorService
from services.duplicate_checker import DuplicateCheckerService
from services.priority_scorer import PriorityScorerService
from services.summarizer import SummarizerService
from services.clustering import ClusteringService

router = APIRouter(prefix="/api/v1/ai", tags=["AI Services"])

classifier_service = ImageClassifierService()
yolo_service = YOLODetectorService()
duplicate_service = DuplicateCheckerService()
priority_service = PriorityScorerService()
summarizer_service = SummarizerService()
clustering_service = ClusteringService()

@router.post("/classify-image", response_model=ImageClassificationResponse)
async def classify_image(req: ImageClassificationRequest):
    """
    Classify municipal civic issue photos using EfficientNetV2 neural vision backbone.
    Outputs normalized category probabilities and explainable confidence metrics.
    """
    try:
        return classifier_service.classify_image(
            image_name=req.image_name,
            context_text=req.context_text,
            image_url=req.image_url
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image classification error: {str(e)}")

@router.post("/detect-objects", response_model=ObjectDetectionResponse)
async def detect_objects(category: ComplaintCategoryEnum, context: str = ""):
    """
    Locate bounding boxes for potholes, asphalt shears, refuse piles, and pipe bursts
    using YOLOv8x deep detection network.
    """
    try:
        return yolo_service.detect_objects(category=category, context=context)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Object detection error: {str(e)}")

@router.post("/check-duplicates", response_model=DuplicateCheckResponse)
async def check_duplicates(req: DuplicateCheckRequest):
    """
    Evaluate duplicate complaints through dual-vector spatial-semantic pipeline:
    Haversine spherical distance (<75m) + Sentence Transformer text cosine similarity.
    """
    try:
        return duplicate_service.check_duplicates(req)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Duplicate check error: {str(e)}")

@router.post("/predict-priority", response_model=PriorityPredictionResponse)
async def predict_priority(req: PriorityPredictionRequest):
    """
    Recommend urgency priority (LOW, MEDIUM, HIGH, CRITICAL) and SLA timeline via
    XGBoost gradient-boosted decision trees trained on multi-attribute hazard factors.
    """
    try:
        return priority_service.predict_priority(req)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Priority recommendation error: {str(e)}")

@router.post("/summarize-complaint", response_model=SummarizationResponse)
async def summarize_complaint(req: SummarizationRequest):
    """
    Generate tactical 1-line dispatcher summary and operational dispatch directive.
    """
    try:
        return summarizer_service.summarize(req)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summarization error: {str(e)}")

@router.post("/cluster-hotspots", response_model=HotspotClusterResponse)
async def cluster_hotspots(req: HotspotClusterRequest):
    """
    Geographic DBSCAN density clustering identifying civic failure hotspots for city planners.
    """
    try:
        return clustering_service.cluster_hotspots(req)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Hotspot clustering error: {str(e)}")
