import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from typing import List, Dict

app = FastAPI(title="AI Knowledge DNA - Machine Learning Microservice")

# Enable CORS for communication from Node.js backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------
# SYNTHETIC DATA & MODEL TRAINING FOR EXAM PREDICTOR
# -----------------
print("Generating synthetic data and training RandomForest models...")

# Features: [study_hours, attendance, logic_gene, coding_gene, math_gene, mock_score]
np.random.seed(42)
num_samples = 500
X_reg = np.random.rand(num_samples, 6)
# Scale features
X_reg[:, 0] = X_reg[:, 0] * 8 + 1      # Study hours: 1 to 9
X_reg[:, 1] = X_reg[:, 1] * 50 + 50     # Attendance: 50% to 100%
X_reg[:, 2] = X_reg[:, 2] * 40 + 60     # Logic: 60% to 100%
X_reg[:, 3] = X_reg[:, 3] * 40 + 60     # Coding: 60% to 100%
X_reg[:, 4] = X_reg[:, 4] * 40 + 60     # Math: 60% to 100%
X_reg[:, 5] = X_reg[:, 5] * 50 + 50     # Mock Score: 50% to 100%

# Target: Exam score (0 to 100). Construct a non-linear relationship
y_reg = (
    0.3 * X_reg[:, 5] +                  # 30% from mock score
    2.5 * X_reg[:, 0] - 0.1 * (X_reg[:, 0]**2) + # quadratic study hours (diminishing returns)
    0.2 * X_reg[:, 1] +                  # 20% attendance
    0.1 * X_reg[:, 2] + 0.1 * X_reg[:, 3] + 0.1 * X_reg[:, 4] +
    np.random.normal(0, 2, num_samples)  # noise
)
y_reg = np.clip(y_reg, 35, 100) # cap scores between 35% and 100%

regressor = RandomForestRegressor(n_estimators=100, random_state=42)
regressor.fit(X_reg, y_reg)

# -----------------
# SYNTHETIC DATA & MODEL TRAINING FOR CAREER GENOME
# -----------------
# Genes: Logic, Coding, Memory, Math, Communication, Creativity, Consistency, Problem Solving
X_cls = np.random.randint(50, 101, size=(500, 8))
y_cls = []

careers = [
    "AI Engineer", 
    "Data Scientist", 
    "Full Stack Developer", 
    "DevOps Engineer", 
    "Cybersecurity Engineer",
    "UI/UX Designer",
    "Product Manager"
]

for row in X_cls:
    logic, coding, memory, math, comm, creat, const, prob_solv = row
    
    # Rule-based synthetic categorization for training
    if coding >= 85 and prob_solv >= 85 and math >= 80:
        y_cls.append(0) # AI Engineer
    elif math >= 80 and logic >= 80 and coding >= 75:
        y_cls.append(1) # Data Scientist
    elif coding >= 75 and const >= 75 and creat >= 70:
        y_cls.append(2) # Full Stack Developer
    elif const >= 85 and coding >= 70:
        y_cls.append(3) # DevOps Engineer
    elif memory >= 80 and logic >= 80 and coding >= 70:
        y_cls.append(4) # Cybersecurity Engineer
    elif creat >= 80 and comm >= 80:
        y_cls.append(5) # UI/UX Designer
    else:
        y_cls.append(6) # Product Manager

classifier = RandomForestClassifier(n_estimators=100, random_state=42)
classifier.fit(X_cls, y_cls)

print("AI Models trained successfully!")

# -----------------
# SCHEMAS
# -----------------
class ExamPredictionRequest(BaseModel):
    study_hours: float
    attendance: float
    logic_gene: float
    coding_gene: float
    math_gene: float
    mock_score: float

class LearningTwinRequest(BaseModel):
    attendance: float
    logic_gene: float
    coding_gene: float
    math_gene: float
    mock_score: float

class CareerPredictionRequest(BaseModel):
    logic: float
    coding: float
    memory: float
    math: float
    communication: float
    creativity: float
    consistency: float
    problem_solving: float

# -----------------
# API ENDPOINTS
# -----------------
@app.get("/")
def read_root():
    return {"status": "online", "message": "Academic Genome AI Engine Running"}

@app.post("/predict-exam")
def predict_exam(req: ExamPredictionRequest):
    try:
        features = [[
            req.study_hours,
            req.attendance,
            req.logic_gene,
            req.coding_gene,
            req.math_gene,
            req.mock_score
        ]]
        prediction = regressor.predict(features)[0]
        # Calculate mock confidence score based on the model's forest trees variance
        tree_preds = [tree.predict(features)[0] for tree in regressor.estimators_]
        variance = np.var(tree_preds)
        confidence = max(50.0, min(99.0, 100.0 - float(variance) * 5))
        
        return {
            "predicted_score": round(float(prediction), 2),
            "confidence": round(confidence, 2)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/simulate-twin")
def simulate_twin(req: LearningTwinRequest):
    try:
        # Simulate different study hours (1 to 10 hours)
        simulation_results = []
        for hours in range(1, 11):
            features = [[
                float(hours),
                req.attendance,
                req.logic_gene,
                req.coding_gene,
                req.math_gene,
                req.mock_score
            ]]
            prediction = regressor.predict(features)[0]
            simulation_results.append({
                "hours": hours,
                "expected_score": round(float(prediction), 2)
            })
        return {"simulation": simulation_results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict-career")
def predict_career(req: CareerPredictionRequest):
    try:
        features = [[
            req.logic,
            req.coding,
            req.memory,
            req.math,
            req.communication,
            req.creativity,
            req.consistency,
            req.problem_solving
        ]]
        probs = classifier.predict_proba(features)[0]
        
        results = []
        for idx, prob in enumerate(probs):
            results.append({
                "career": careers[idx],
                "fit_score": round(float(prob * 100), 2)
            })
            
        # Sort careers by best match
        results = sorted(results, key=lambda x: x["fit_score"], reverse=True)
        return {"career_genome": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
