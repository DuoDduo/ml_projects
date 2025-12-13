from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import numpy as np
import joblib
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Breast Cancer Prediction API",
    description="AI-powered breast cancer diagnosis support system",
    version="2.0.0"
)

# CRITICAL: Configure CORS BEFORE any routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"], 
)

# Load models
try:
    model = joblib.load("best_model.pkl")
    scaler = joblib.load("standard_scaler.pkl")
    logger.info("Models loaded successfully")
except Exception as e:
    logger.error(f"Failed to load models: {str(e)}")
    model = None
    scaler = None

# Pydantic models
class PatientData(BaseModel):
    radius_mean: float
    texture_mean: float
    smoothness_mean: float
    compactness_mean: float
    concavity_mean: float
    symmetry_mean: float
    fractal_dimension_mean: float
    radius_se: float
    texture_se: float
    smoothness_se: float
    compactness_se: float
    concavity_se: float
    concave_points_se: float
    symmetry_se: float
    fractal_dimension_se: float
    smoothness_worst: float
    compactness_worst: float
    concavity_worst: float
    symmetry_worst: float
    fractal_dimension_worst: float

class PredictionResponse(BaseModel):
    prediction: str
    prediction_class: str
    confidence: float
    risk_level: str
    timestamp: str
    recommendations: list

# Root endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to Breast Cancer Prediction API",
        "version": "2.0.0",
        "status": "operational",
        "docs": "/docs"
    }

# Health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy" if (model is not None and scaler is not None) else "degraded",
        "model_loaded": model is not None,
        "scaler_loaded": scaler is not None
    }

# Prediction endpoint
@app.post("/predict", response_model=PredictionResponse)
async def predict(data: PatientData):
    try:
        if model is None or scaler is None:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Models not loaded"
            )
        
        # Prepare features
        features = np.array([[
            data.radius_mean, data.texture_mean, data.smoothness_mean,
            data.compactness_mean, data.concavity_mean, data.symmetry_mean,
            data.fractal_dimension_mean, data.radius_se, data.texture_se,
            data.smoothness_se, data.compactness_se, data.concavity_se,
            data.concave_points_se, data.symmetry_se, data.fractal_dimension_se,
            data.smoothness_worst, data.compactness_worst, data.concavity_worst,
            data.symmetry_worst, data.fractal_dimension_worst
        ]])
        
        # Scale and predict
        scaled_features = scaler.transform(features)
        prediction = model.predict(scaled_features)
        diagnosis = prediction[0]
        
        
        # Get confidence
        try:
            confidence = float(np.max(model.predict_proba(scaled_features)))
        except:
            confidence = 0.85
        
        
        # Assess risk
        if diagnosis == "Malignant":
            risk = "High" if confidence > 0.9 else "Moderate" if confidence > 0.75 else "Low"
        else:
            risk = "Low"
        
        # Generate recommendations
        if diagnosis == "Malignant":
            recommendations = [
                "Immediate consultation with oncology specialist required",
                "Schedule comprehensive diagnostic imaging",
                "Arrange biopsy for histological confirmation",
                "Discuss treatment options with multidisciplinary team"
            ]
        else:
            recommendations = [
                "Continue regular screening schedule",
                "Follow-up examination in 6-12 months",
                "Maintain healthy lifestyle and self-examination routine"
            ]
        
        logger.info(f"Prediction: {diagnosis} (confidence: {confidence:.2f})")
        
        return PredictionResponse(
            prediction=diagnosis,
            prediction_class=diagnosis,
            confidence=round(confidence, 4),
            risk_level=risk,
            timestamp=datetime.utcnow().isoformat(),
            recommendations=recommendations
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )

# Run with: uvicorn app:app --reload --host 0.0.0.0 --port 8000