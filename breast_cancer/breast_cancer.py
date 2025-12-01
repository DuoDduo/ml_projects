# from fastapi import FastAPI
# from pydantic import BaseModel
# import numpy as np
# import joblib

# # Initialize app
# app = FastAPI(title="Breast Cancer Prediction API")

# # Load trained model, scaler, and selected features
# model = joblib.load("best_model.pkl")
# scaler = joblib.load("standard_scaler.pkl")
# selected_features = joblib.load("selected_features.pkl")  # List of features in correct order

# # Dynamically create Pydantic model using selected_features
# class PatientData(BaseModel):
#     pass

# # Add attributes to PatientData dynamically
# for feature in selected_features:
#     setattr(PatientData, feature, (float, ...))

# # Home endpoint
# @app.get("/")
# def home():
#     return {"message": "Welcome to Breast Cancer Prediction"}

# # Prediction endpoint
# @app.post("/predict")
# def predict(data: PatientData):
#     # Collect features in the correct order
#     features = np.array([[getattr(data, feature) for feature in selected_features]])

#     # Scale features
#     scaled_features = scaler.transform(features)

#     # Make prediction
#     prediction = model.predict(scaled_features)
#     probability = model.predict_proba(scaled_features)[0, 1]

#     return {
#         "prediction": int(prediction[0]),
#         "probability": float(probability)
#     }

# # Run app with:
# # uvicorn app:app --reload
