import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
import joblib

# Set random seed for reproducibility
np.random.seed(42)

# Generate synthetic Indian loan data
n_samples = 3000

# Features
age = np.random.randint(21, 60, n_samples)
gender = np.random.choice(['Male', 'Female', 'Other'], n_samples, p=[0.7, 0.28, 0.02])
marital_status = np.random.choice(['Single', 'Married', 'Divorced', 'Widowed'], n_samples)
education = np.random.choice(['Undergraduate', 'Graduate', 'Post-Graduate', 'Doctorate'], n_samples)
employment_type = np.random.choice(['Salaried', 'Self-Employed Professional', 'Self-Employed Non-Professional', 'Business'], n_samples)
monthly_income = np.random.randint(15000, 300000, n_samples)
co_applicant_income = np.where(np.random.rand(n_samples) > 0.4, np.random.randint(10000, 100000, n_samples), 0)
loan_amount = np.random.randint(50000, 10000000, n_samples)
loan_term = np.random.choice([12, 24, 36, 48, 60, 120, 240, 360], n_samples)
# Assuming roughly 1% interest per month for EMI calculation
interest_rate = 0.01 
emi = (loan_amount * interest_rate * ((1 + interest_rate)**loan_term)) / (((1 + interest_rate)**loan_term) - 1)

cibil_score = np.random.randint(300, 900, n_samples)
property_area = np.random.choice(['Urban', 'Semi-Urban', 'Rural'], n_samples)
states = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Telangana', 'West Bengal', 'Rajasthan', 'Uttar Pradesh', 'Kerala', 'Other']
state = np.random.choice(states, n_samples)
loan_purpose = np.random.choice(['Personal', 'Home', 'Auto', 'Education', 'Business'], n_samples)

# Create DataFrame
df = pd.DataFrame({
    'Age': age,
    'Gender': gender,
    'Marital_Status': marital_status,
    'Education': education,
    'Employment_Type': employment_type,
    'Monthly_Income': monthly_income,
    'Co_Applicant_Income': co_applicant_income,
    'EMI': emi,
    'Loan_Amount': loan_amount,
    'Loan_Term': loan_term,
    'CIBIL_Score': cibil_score,
    'Property_Area': property_area,
    'State': state,
    'Loan_Purpose': loan_purpose
})

# Define target variable (Approval) based on some logical rules to make the model learn something sensible
foir = df['EMI'] / (df['Monthly_Income'] + df['Co_Applicant_Income'] + 1)
score = np.zeros(n_samples)

# CIBIL Rules
score += (df['CIBIL_Score'] >= 750) * 4
score += ((df['CIBIL_Score'] >= 650) & (df['CIBIL_Score'] < 750)) * 1
score -= (df['CIBIL_Score'] < 600) * 4

# FOIR (Fixed Obligation to Income Ratio) Rules
score += (foir < 0.4) * 2
score -= (foir > 0.6) * 3

# Employment Rules
score += (df['Employment_Type'] == 'Salaried') * 1
score -= (df['Age'] < 25) * 1

# Add some noise
score += np.random.normal(0, 1.5, n_samples)

# Convert to binary target
df['Approved'] = (score > 1).astype(int)

# Separate features and target
X = df.drop('Approved', axis=1)
y = df['Approved']

# Define categorical and numerical columns
categorical_cols = ['Gender', 'Marital_Status', 'Education', 'Employment_Type', 'Property_Area', 'State', 'Loan_Purpose']
numerical_cols = ['Age', 'Monthly_Income', 'Co_Applicant_Income', 'EMI', 'Loan_Amount', 'Loan_Term', 'CIBIL_Score']

# Preprocessing pipeline
numeric_transformer = StandardScaler()
categorical_transformer = OneHotEncoder(handle_unknown='ignore')

preprocessor = ColumnTransformer(
    transformers=[
        ('num', numeric_transformer, numerical_cols),
        ('cat', categorical_transformer, categorical_cols)
    ])

# Create the pipeline with a Random Forest model
clf = Pipeline(steps=[('preprocessor', preprocessor),
                      ('classifier', RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42))])

# Train the model
print("Training Random Forest Classifier on Indian Loan Data...")
clf.fit(X, y)

accuracy = clf.score(X, y)
print(f"Training Accuracy: {accuracy:.2f}")

# Save the model pipeline
model_file = 'loan_model.pkl'
joblib.dump(clf, model_file)
print(f"Model saved to {model_file}")
