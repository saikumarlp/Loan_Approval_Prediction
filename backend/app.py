from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Load the trained model
try:
    model = joblib.load('loan_model.pkl')
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

@app.route('/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({'error': 'Model not loaded on server.'}), 500
        
    try:
        data = request.json
        
        # Expected fields: Age, Gender, Marital_Status, Education, Employment_Type, 
        # Monthly_Income, Co_Applicant_Income, EMI, Loan_Amount, Loan_Term, CIBIL_Score,
        # Property_Area, State, Loan_Purpose
        
        # Create a DataFrame from the input data (single row)
        input_data = pd.DataFrame([{
            'Age': int(data.get('age', 30)),
            'Gender': data.get('gender', 'Male'),
            'Marital_Status': data.get('maritalStatus', 'Single'),
            'Education': data.get('education', 'Graduate'),
            'Employment_Type': data.get('employmentType', 'Salaried'),
            'Monthly_Income': float(data.get('monthlyIncome', 0)),
            'Co_Applicant_Income': float(data.get('coApplicantIncome', 0)),
            'EMI': float(data.get('emi', 0)),
            'Loan_Amount': float(data.get('loanAmount', 0)),
            'Loan_Term': int(data.get('loanTerm', 36)),
            'CIBIL_Score': int(data.get('cibilScore', 300)),
            'Property_Area': data.get('propertyArea', 'Urban'),
            'State': data.get('state', 'Maharashtra'),
            'Loan_Purpose': data.get('loanPurpose', 'Personal')
        }])
        
        # Make prediction
        prediction = model.predict(input_data)[0]
        prediction_proba = model.predict_proba(input_data)[0]
        
        # confidence is the probability of the predicted class
        confidence = round(float(prediction_proba[prediction]) * 100, 2)
        
        # Determine status
        status = 'Approved' if prediction == 1 else 'Rejected'
        
        # Calculate Risk Level
        cibil = input_data['CIBIL_Score'][0]
        foir = input_data['EMI'][0] / max((input_data['Monthly_Income'][0] + input_data['Co_Applicant_Income'][0]), 1)
        
        if cibil < 600 or foir > 0.6:
            risk_level = 'High'
        elif cibil < 700 or foir > 0.4:
            risk_level = 'Medium'
        else:
            risk_level = 'Low'
            
        # Generate reasons based on logic
        reasons = []
        if cibil < 600:
            reasons.append("CIBIL score is below the acceptable threshold.")
        elif cibil >= 750:
            reasons.append("Excellent CIBIL score.")
            
        if foir > 0.6:
            reasons.append("High Fixed Obligation to Income Ratio (FOIR).")
        elif foir < 0.4:
            reasons.append("Healthy income-to-EMI ratio.")
            
        if input_data['Age'][0] < 21:
            reasons.append("Applicant age is below minimum requirement.")
            
        if not reasons:
            reasons.append("Application meets standard criteria.")
            
        # Add rejection specific reason if rejected but no bad reasons
        if status == 'Rejected' and len([r for r in reasons if "below" in r or "High Fixed" in r]) == 0:
            reasons.append("Overall profile risk score did not meet approval criteria.")

        return jsonify({
            'status': status,
            'confidence': confidence,
            'riskLevel': risk_level,
            'reasons': reasons
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
