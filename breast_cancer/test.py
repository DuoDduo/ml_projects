from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import joblib

# Initialize app
app = FastAPI(title="Breast Cancer Prediction API")

# Load the trained model and scaler
model = joblib.load("best_model.pkl")
scaler = joblib.load("standard_scaler.pkl")


# creating the pydantic model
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

# creating our endpoints
# home endpoint
@app.get("/")
def home():
    return{"message":"Welcome to Breast Cancer Prediction"}
 
# Define a prediction endpoint
@app.post("/predict")
def predict(data: PatientData):
    features= np.array([[
        data.radius_mean,
        data.texture_mean,
        data.smoothness_mean,
        data.compactness_mean,
        data.concavity_mean,
        data.symmetry_mean,
        data.fractal_dimension_mean,
        data.radius_se,
        data.texture_se,
        data.smoothness_se,
        data.compactness_se,
        data.concavity_se,
        data.concave_points_se,
        data.symmetry_se,
        data.fractal_dimension_se,
        data.smoothness_worst,
        data.compactness_worst,
        data.concavity_worst,
        data.symmetry_worst,
        data.fractal_dimension_worst
    ]])

    
    # scaling our input features using the loaded scaler to normalize the input
    scaled_features = scaler.transform(features)  
     # making preditions with the loaded model
    prediction = model.predict(scaled_features)

    return {
        "prediction":prediction[0],
    }

  
# running our prediction app

# run app with --uvicorn app: app --reload