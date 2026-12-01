import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.ai_router import router as ai_router

app = FastAPI(
    title="CivicPulse AI - Intelligent Civic Vision & Urgency Microservice",
    description="Production-grade AI/ML inference service providing image classification, YOLO object detection, semantic duplicate detection, XGBoost priority scoring, and DBSCAN geographic hotspot clustering for municipal governance.",
    version="2.4.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router)

@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "CivicPulse AI Microservice",
        "version": "2.4.0",
        "engine": "PyTorch / FastAPI / Scikit-learn / XGBoost Runtime",
        "capabilities": [
            "EfficientNet Image Classification",
            "YOLO Hazard Object Detection",
            "Semantic + Geographic Duplicate Detection",
            "XGBoost Priority Scoring",
            "Field Dispatch Summarization",
            "DBSCAN Spatial Hotspot Clustering"
        ]
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
