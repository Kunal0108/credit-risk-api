from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
import json
from fastapi.middleware.cors import CORSMiddleware
import shap


model = joblib.load("credit_model.joblib")
scaler = joblib.load("scaler.joblib")

shap_background = joblib.load("shap_background.joblib")
explainer = shap.LinearExplainer(model, shap_background)

with open("model_columns.json") as f:
    model_columns = json.load(f)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Applicant(BaseModel):
    duration_months: int
    credit_amount: float
    installment_rate_pct: int
    present_residence_since: int
    age: int
    existing_credits_count: int
    people_liable: int
    checking_account_status: str
    credit_history: str
    purpose: str
    savings_account: str
    employment_since: str
    personal_status_sex: str
    other_debtors_guarantors: str
    property: str
    other_installment_plans: str
    housing: str
    job: str
    telephone: str
    foreign_worker: str

@app.post("/predict")
def predict(applicant: Applicant):
    # Convert the incoming applicant into a one-row DataFrame
    input_df = pd.DataFrame([applicant.dict()])

    # One-hot encode it the same way training data was encoded
    input_encoded = pd.get_dummies(input_df)

    # Make sure it has exactly the same as the training data,
    # in the same order - fill missing columns with 0s
    input_encoded = input_encoded.reindex(columns=model_columns, fill_value=0)

    # Scale it using the SAME scaler fitted on the training data
    input_scaled = scaler.transform(input_encoded)

    # Predict
    prediction = model.predict(input_scaled)[0]
    probability = model.predict_proba(input_scaled)[0][1]

    shap_values = explainer(pd.DataFrame(input_scaled, columns=model_columns))
    contributions = list(zip(model_columns, shap_values.values[0]))
    contributions.sort(key=lambda x: abs(x[1]), reverse=True)
    top_factors = [
         {"feature": feat, "impact": round(float(val), 4)}
         for feat, val in contributions[:5]
]

    return {
        "default_prediction": int(prediction),
        "default_probability": float(probability),
        "top_factors": top_factors
    }

   