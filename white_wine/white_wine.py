# importing all neccessary libraries

from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd

# loading our saved model
model = joblib.load("best_white_wine_model.pkl")
scaler = joblib.load("white_wine_scaler.pkl")

# initializing fastAPI
app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# creating the pydantc model
class WhiteWineFeatures(BaseModel):
    fixed_acidity: float
    volatile_acidity: float
    citric_acid: float
    residual_sugar: float
    chloride: float
    free_sulfur_dioxide: float
    total_sulfur_dioxide: float
    density: float
    pH: float
    sulphates: float
    alcohol: float
    
# creating our endpoints
# home endpoint
@app.get("/")
def home():
    return{"message":"Welcome to White Wine Quality Predictor"} 

# prediction endpoint
@app.post("/predict")
def predict(wine:WhiteWineFeatures):
    features =np.array([[
        wine.fixed_acidity,
        wine.volatile_acidity,
        wine.citric_acid,
        wine.residual_sugar,
        wine.chloride,
        wine.free_sulfur_dioxide,
        wine.total_sulfur_dioxide,
        wine.density,
        wine.pH,
        wine.sulphates,
        wine.alcohol    
    ]])
    
# scaling our input features using the loaded scaler to normalize the input
    scaled_features = scaler.transform(features)
    
    # making preditions with the loaded model
    prediction = model.predict(scaled_features)
    
    # returning the predivtion and converting to string for serialization
    return {"prediction": str(prediction[0])}
# running our prediction app

# run app with --uvicorn white_wine: app --reload
