#  1. IMPORTS
# These imports are for data handling and machine learning
import pandas as pd
import numpy as np
import joblib
from sklearn.preprocessing import MinMaxScaler, StandardScaler # Note: The video uses MinMaxScaler
from sklearn.model_selection import train_test_split, GridSearchCV, cross_val_score
from sklearn.metrics import accuracy_score, confusion_matrix, ConfusionMatrixDisplay, classification_report
import matplotlib.pyplot as plt

# Import all the models to test
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC 
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.ensemble import RandomForestClassifier # This is the model that is actually tuned


#2. DATA LOADING AND PREPROCESSING

# Load your dataset
 df = pd.read_csv('winequality-red.csv') 


# Data preprocessing
X = df.drop(columns = "quality")
y = df.quality

# lets scale the features
scaler = MinMaxScaler(feature_range = (0,1))
X_scaled = scaler.fit_transform(X)


# 3. TRAIN-TEST SPLIT 

X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size = 0.2, random_state = 42)


# === 4. MODEL EVALUATION LOOP ===
models = {
    "Logistic Regression": LogisticRegression(),
    "SVM": RandomForestClassifier(), 
    "Decision Tree": DecisionTreeClassifier(),
    "K-Nearest Neighbors": KNeighborsClassifier(),
    "Naive Bayes": GaussianNB()
}

# initialize a dictionary to store the models
results = {}
for model_name, model in models.items():
    print(f"Training {model_name}...")
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    results[model_name] = accuracy
    print(f"{model_name} Accuracy: {accuracy}")

    # lets include confusion matrix
    cm = confusion_matrix(y_test, y_pred)
    disp = ConfusionMatrixDisplay(confusion_matrix=cm)
    
    # Plot with model name as title
    disp.plot(cmap='Blues')
    plt.title(f"Confusion Matrix: {model_name}")
    plt.show()


# 5. HYPERPARAMETER TUNING (RANDOM FOREST)

# lets tune Random Forest - Hyperparameters
param_grid = {
    "n_estimators": [50, 100, 200],
    "max_depth": [10, 20, 30],
    "min_samples_split": [2, 5, 10],
    "min_samples_leaf": [1, 2, 4]
}

# lets define GridSearchCV
grid_search = GridSearchCV(RandomForestClassifier(random_state = 234), param_grid = param_grid, cv = 5, n_jobs = -1, verbose = 1)
grid_search.fit(X_train, y_train)
print(f"Best parameters for Random Forest: {grid_search.best_params_}")


#  FINAL EVALUATION OF BEST MODEL
# Cross validation score for the best model - Random Forest
Best_model = grid_search.best_estimator_
cv_scores = cross_val_score(Best_model, X_scaled, y, cv = 5)
print(f"Cross-validation scores for Random Forest: {cv_scores}")
print(f"Mean cross-validation score: {cv_scores.mean()}")

# Classification report for the best model
y_pred = Best_model.predict(X_test)
print("\nClassification Report:")
print(classification_report(y_test, y_pred, zero_division = 1))


#  7. SAVE THE MODEL AND SCALER 
# lets save our best model as a pickle file
joblib.dump(Best_model, "best_model.pkl")

# lets save the scaler (MinMaxScaler used for the feature scaling)
joblib.dump(scaler, "scaler.pkl")
print("Model and scaler have been saved successfully.")