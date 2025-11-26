"""
ML Model Serving Infrastructure
FastAPI server for serving ML models in production
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Dict, Optional
import logging
import asyncio
from datetime import datetime
import json

from models.recommendation_model import HybridRecommendationModel
from models.fraud_detection_model import EnsembleFraudDetector
from models.content_moderation_model import ComprehensiveContentModerator
from models.creator_performance_model import CreatorPerformanceModel, ChurnPredictionModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Elixio ML Model Server", version="1.0.0")

# Global model instances
recommendation_model = None
fraud_detector = None
content_moderator = None
creator_performance_model = None
churn_model = None

# Model metadata
model_metadata = {
    "recommendation": {"version": "1.0.0", "last_updated": None, "status": "uninitialized"},
    "fraud_detection": {"version": "1.0.0", "last_updated": None, "status": "uninitialized"},
    "content_moderation": {"version": "1.0.0", "last_updated": None, "status": "uninitialized"},
    "creator_performance": {"version": "1.0.0", "last_updated": None, "status": "uninitialized"},
}


# Request/Response Models
class RecommendationRequest(BaseModel):
    user_id: str
    n_recommendations: int = 10


class RecommendationResponse(BaseModel):
    user_id: str
    recommendations: List[Dict[str, float]]
    model_version: str
    timestamp: str


class FraudDetectionRequest(BaseModel):
    transaction_id: str
    amount: float
    merchant_id: str
    user_id: str
    location: str
    device_id: str


class FraudDetectionResponse(BaseModel):
    transaction_id: str
    is_fraud: bool
    fraud_probability: float
    risk_score: float
    model_version: str
    timestamp: str


class ContentModerationRequest(BaseModel):
    content_id: str
    text: str
    content_type: str = "review"


class ContentModerationResponse(BaseModel):
    content_id: str
    action: str
    confidence: float
    details: Dict
    model_version: str
    timestamp: str


class CreatorPerformanceRequest(BaseModel):
    creator_id: str
    metrics: Dict[str, float]


class CreatorPerformanceResponse(BaseModel):
    creator_id: str
    predicted_revenue: float
    predicted_engagement: float
    growth_rate: float
    churn_risk: float
    model_version: str
    timestamp: str


class HealthResponse(BaseModel):
    status: str
    models: Dict
    timestamp: str


# Initialization
@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    global recommendation_model, fraud_detector, content_moderator
    global creator_performance_model, churn_model

    logger.info("Initializing ML models...")

    try:
        # Initialize recommendation model
        recommendation_model = HybridRecommendationModel()
        model_metadata["recommendation"]["status"] = "initialized"
        logger.info("Recommendation model initialized")

        # Initialize fraud detector
        fraud_detector = EnsembleFraudDetector()
        model_metadata["fraud_detection"]["status"] = "initialized"
        logger.info("Fraud detector initialized")

        # Initialize content moderator
        content_moderator = ComprehensiveContentModerator()
        model_metadata["content_moderation"]["status"] = "initialized"
        logger.info("Content moderator initialized")

        # Initialize creator performance model
        creator_performance_model = CreatorPerformanceModel()
        model_metadata["creator_performance"]["status"] = "initialized"
        logger.info("Creator performance model initialized")

        # Initialize churn model
        churn_model = ChurnPredictionModel()
        model_metadata["creator_performance"]["status"] = "initialized"
        logger.info("Churn model initialized")

        logger.info("All models initialized successfully")

    except Exception as e:
        logger.error(f"Error initializing models: {e}")
        raise


# Health Check
@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Check model server health"""
    return HealthResponse(
        status="healthy",
        models=model_metadata,
        timestamp=datetime.utcnow().isoformat(),
    )


# Recommendation Endpoints
@app.post("/api/recommend", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    """Get product recommendations for a user"""
    try:
        if recommendation_model is None:
            raise HTTPException(status_code=503, detail="Recommendation model not initialized")

        recommendations = recommendation_model.predict(request.user_id, request.n_recommendations)

        return RecommendationResponse(
            user_id=request.user_id,
            recommendations=[{"product_id": pid, "score": score} for pid, score in recommendations],
            model_version=model_metadata["recommendation"]["version"],
            timestamp=datetime.utcnow().isoformat(),
        )

    except Exception as e:
        logger.error(f"Error in recommendation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Fraud Detection Endpoints
@app.post("/api/detect-fraud", response_model=FraudDetectionResponse)
async def detect_fraud(request: FraudDetectionRequest):
    """Detect fraudulent transactions"""
    try:
        if fraud_detector is None:
            raise HTTPException(status_code=503, detail="Fraud detector not initialized")

        # Prepare features
        import pandas as pd

        features = pd.DataFrame(
            [
                {
                    "amount": request.amount,
                    "merchant_id": request.merchant_id,
                    "user_id": request.user_id,
                    "location": request.location,
                    "device_id": request.device_id,
                }
            ]
        )

        predictions, probabilities = fraud_detector.predict(features)

        is_fraud = predictions[0] == 1
        fraud_probability = probabilities[0]
        risk_score = fraud_probability * 100

        return FraudDetectionResponse(
            transaction_id=request.transaction_id,
            is_fraud=is_fraud,
            fraud_probability=fraud_probability,
            risk_score=risk_score,
            model_version=model_metadata["fraud_detection"]["version"],
            timestamp=datetime.utcnow().isoformat(),
        )

    except Exception as e:
        logger.error(f"Error in fraud detection: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Content Moderation Endpoints
@app.post("/api/moderate-content", response_model=ContentModerationResponse)
async def moderate_content(request: ContentModerationRequest):
    """Moderate user-generated content"""
    try:
        if content_moderator is None:
            raise HTTPException(status_code=503, detail="Content moderator not initialized")

        result = content_moderator.moderate(request.text)

        return ContentModerationResponse(
            content_id=request.content_id,
            action=result["action"],
            confidence=result["confidence"],
            details={
                "hate_speech": result["hate_speech"],
                "toxicity": result["toxicity"],
                "spam": result["spam"],
            },
            model_version=model_metadata["content_moderation"]["version"],
            timestamp=datetime.utcnow().isoformat(),
        )

    except Exception as e:
        logger.error(f"Error in content moderation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Creator Performance Endpoints
@app.post("/api/predict-creator-performance", response_model=CreatorPerformanceResponse)
async def predict_creator_performance(request: CreatorPerformanceRequest):
    """Predict creator performance metrics"""
    try:
        if creator_performance_model is None:
            raise HTTPException(status_code=503, detail="Creator performance model not initialized")

        import pandas as pd

        # Prepare features
        features = pd.DataFrame([request.metrics])

        # Get predictions
        revenue = creator_performance_model.predict_revenue(features)[0]
        engagement = creator_performance_model.predict_engagement(features)[0]
        growth = creator_performance_model.predict_growth_rate(features)[0]

        # Get churn risk
        churn_risk = churn_model.predict_churn_risk(features)[0]

        return CreatorPerformanceResponse(
            creator_id=request.creator_id,
            predicted_revenue=float(revenue),
            predicted_engagement=float(engagement),
            growth_rate=float(growth),
            churn_risk=float(churn_risk),
            model_version=model_metadata["creator_performance"]["version"],
            timestamp=datetime.utcnow().isoformat(),
        )

    except Exception as e:
        logger.error(f"Error in creator performance prediction: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Batch Operations
@app.post("/api/batch-recommend")
async def batch_recommend(requests: List[RecommendationRequest]):
    """Get recommendations for multiple users"""
    try:
        results = []
        for req in requests:
            recommendations = recommendation_model.predict(req.user_id, req.n_recommendations)
            results.append(
                {
                    "user_id": req.user_id,
                    "recommendations": [{"product_id": pid, "score": score} for pid, score in recommendations],
                }
            )
        return results

    except Exception as e:
        logger.error(f"Error in batch recommendation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/batch-moderate")
async def batch_moderate(requests: List[ContentModerationRequest]):
    """Moderate multiple content items"""
    try:
        results = []
        for req in requests:
            result = content_moderator.moderate(req.text)
            results.append(
                {
                    "content_id": req.content_id,
                    "action": result["action"],
                    "confidence": result["confidence"],
                }
            )
        return results

    except Exception as e:
        logger.error(f"Error in batch moderation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Model Management
@app.post("/api/reload-models")
async def reload_models(background_tasks: BackgroundTasks):
    """Reload all models"""
    background_tasks.add_task(startup_event)
    return {"status": "reloading"}


@app.get("/api/model-stats/{model_name}")
async def get_model_stats(model_name: str):
    """Get model statistics"""
    if model_name not in model_metadata:
        raise HTTPException(status_code=404, detail="Model not found")

    return model_metadata[model_name]


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
