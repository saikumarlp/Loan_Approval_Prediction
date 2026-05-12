import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loanService } from '../services/loanService';
import Alert from '../components/Alert';

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Other'
];

const LoanPredictionForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
    age: '',
    gender: 'Male',
    maritalStatus: 'Single',
    education: 'Graduate',
    employmentType: 'Salaried',
    monthlyIncome: '',
    coApplicantIncome: '0',
    emi: '0',
    loanAmount: '',
    loanTerm: '36',
    cibilScore: '',
    propertyArea: 'Urban',
    state: 'Maharashtra',
    loanPurpose: 'Personal',
    aadhaar: '',
    pan: ''
  });
  
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    let value = e.target.value;
    if (e.target.name === 'pan') {
      value = value.toUpperCase();
    }
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validations
    if (formData.monthlyIncome <= 0 || formData.loanAmount <= 0) {
      setError('Income and Loan Amount must be greater than zero.');
      return;
    }
    
    if (formData.cibilScore < 300 || formData.cibilScore > 900) {
      setError('CIBIL Score must be between 300 and 900.');
      return;
    }

    if (!/^\d{4}$/.test(formData.aadhaar)) {
      setError('Aadhaar must be exactly the last 4 digits.');
      return;
    }

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan)) {
      setError('Invalid PAN format. Example: ABCDE1234F');
      return;
    }

    setLoading(true);

    try {
      // Call Flask ML Backend
      const prediction = await loanService.predictLoanApproval(formData);
      
      const appData = {
        ...formData,
        status: prediction.status,
        confidence: prediction.confidence,
        riskLevel: prediction.riskLevel,
        reasons: prediction.reasons
      };

      loanService.saveApplication(appData, user.id);
      
      setResult(prediction);
    } catch (err) {
      setError(err.message || 'Failed to connect to prediction server.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    const isApproved = result.status === 'Approved';
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-7">
            <div className={`card shadow border-0 border-top border-4 ${isApproved ? 'border-success' : 'border-danger'}`}>
              <div className="card-body p-5 text-center">
                <div className={`mb-4 rounded-circle d-inline-flex align-items-center justify-content-center ${isApproved ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`} style={{ width: '80px', height: '80px' }}>
                  <i className={`bi fs-1 ${isApproved ? 'bi-check-lg' : 'bi-x-lg'}`}></i>
                </div>
                <h3 className="fw-bold mb-3">{isApproved ? 'Application Approved' : 'Application Rejected'}</h3>
                <p className="text-muted mb-4">
                  Based on our AI model analysis, we have {isApproved ? 'approved' : 'declined'} your preliminary application.
                </p>
                
                <div className="bg-light p-4 rounded mb-4">
                  <div className="row text-center mb-4">
                    <div className="col-6 border-end">
                      <h6 className="text-uppercase text-muted fw-bold mb-1">Confidence</h6>
                      <h3 className={`fw-bold mb-0 ${isApproved ? 'text-success' : 'text-danger'}`}>{result.confidence}%</h3>
                    </div>
                    <div className="col-6">
                      <h6 className="text-uppercase text-muted fw-bold mb-1">Risk Level</h6>
                      <h3 className={`fw-bold mb-0 ${result.riskLevel === 'Low' ? 'text-success' : result.riskLevel === 'Medium' ? 'text-warning' : 'text-danger'}`}>{result.riskLevel}</h3>
                    </div>
                  </div>
                  <div className="progress mb-3" style={{ height: '10px' }}>
                    <div 
                      className={`progress-bar ${isApproved ? 'bg-success' : 'bg-danger'}`} 
                      role="progressbar" 
                      style={{ width: `${result.confidence}%` }} 
                    ></div>
                  </div>
                  
                  <div className="text-start mt-4">
                    <h6 className="fw-bold text-dark mb-2">Analysis Factors:</h6>
                    <ul className="list-group list-group-flush bg-transparent">
                      {result.reasons && result.reasons.map((reason, idx) => (
                        <li key={idx} className="list-group-item bg-transparent px-0 border-0 d-flex align-items-start">
                          <i className="bi bi-info-circle text-primary me-2 mt-1"></i>
                          <span className="small text-muted">{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                  <button onClick={() => navigate('/dashboard')} className="btn btn-primary px-4">Go to Dashboard</button>
                  <button onClick={() => {
                    setResult(null);
                    setFormData({...formData, monthlyIncome: '', loanAmount: '', aadhaar: '', pan: ''});
                  }} className="btn btn-outline-secondary px-4">New Application</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-9">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white py-4 px-4 px-md-5 border-bottom">
              <h4 className="mb-0 fw-bold text-primary">Loan Application</h4>
              <p className="text-muted small mb-0 mt-1">Complete the form below to get an instant AI-powered prediction.</p>
            </div>
            <div className="card-body p-4 p-md-5">
              <Alert type="danger" message={error} onClose={() => setError('')} />
              
              <form onSubmit={handleSubmit}>
                <h6 className="fw-bold mb-3 text-uppercase text-muted border-bottom pb-2">Personal Identity</h6>
                <div className="row mb-4">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Full Name</label>
                    <input type="text" className="form-control" name="fullName" value={formData.fullName} onChange={handleChange} required />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label fw-semibold">Age</label>
                    <input type="number" className="form-control" name="age" value={formData.age} onChange={handleChange} required min="18" max="100" />
                  </div>
                  <div className="col-md-3 mb-3">
                    <label className="form-label fw-semibold">Gender</label>
                    <select className="form-select" name="gender" value={formData.gender} onChange={handleChange}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Marital Status</label>
                    <select className="form-select" name="maritalStatus" value={formData.maritalStatus} onChange={handleChange}>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Aadhaar (Last 4 Digits)</label>
                    <input type="text" className="form-control" name="aadhaar" value={formData.aadhaar} onChange={handleChange} required maxLength="4" placeholder="e.g. 1234" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">PAN Number</label>
                    <input type="text" className="form-control" name="pan" value={formData.pan} onChange={handleChange} required maxLength="10" placeholder="ABCDE1234F" />
                  </div>
                </div>

                <h6 className="fw-bold mb-3 text-uppercase text-muted border-bottom pb-2">Financial & Employment Details</h6>
                <div className="row mb-4">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Employment Type</label>
                    <select className="form-select" name="employmentType" value={formData.employmentType} onChange={handleChange}>
                      <option value="Salaried">Salaried</option>
                      <option value="Self-Employed Professional">Self-Employed Professional</option>
                      <option value="Self-Employed Non-Professional">Self-Employed Non-Professional</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Education Level</label>
                    <select className="form-select" name="education" value={formData.education} onChange={handleChange}>
                      <option value="Undergraduate">Undergraduate</option>
                      <option value="Graduate">Graduate</option>
                      <option value="Post-Graduate">Post-Graduate</option>
                      <option value="Doctorate">Doctorate</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Monthly Income (₹)</label>
                    <input type="number" className="form-control" name="monthlyIncome" value={formData.monthlyIncome} onChange={handleChange} required />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Co-Applicant Income (₹)</label>
                    <input type="number" className="form-control" name="coApplicantIncome" value={formData.coApplicantIncome} onChange={handleChange} />
                    <div className="form-text">0 if none</div>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Current EMI (₹)</label>
                    <input type="number" className="form-control" name="emi" value={formData.emi} onChange={handleChange} />
                  </div>
                </div>

                <h6 className="fw-bold mb-3 text-uppercase text-muted border-bottom pb-2">Loan Request</h6>
                <div className="row mb-4">
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Loan Amount (₹)</label>
                    <input type="number" className="form-control" name="loanAmount" value={formData.loanAmount} onChange={handleChange} required />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Loan Term (Months)</label>
                    <select className="form-select" name="loanTerm" value={formData.loanTerm} onChange={handleChange}>
                      <option value="12">1 Year (12M)</option>
                      <option value="24">2 Years (24M)</option>
                      <option value="36">3 Years (36M)</option>
                      <option value="48">4 Years (48M)</option>
                      <option value="60">5 Years (60M)</option>
                      <option value="120">10 Years (120M)</option>
                      <option value="240">20 Years (240M)</option>
                      <option value="360">30 Years (360M)</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Loan Purpose</label>
                    <select className="form-select" name="loanPurpose" value={formData.loanPurpose} onChange={handleChange}>
                      <option value="Personal">Personal</option>
                      <option value="Home">Home</option>
                      <option value="Auto">Auto</option>
                      <option value="Education">Education</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>
                  
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">CIBIL Score (300-900)</label>
                    <input type="number" className="form-control" name="cibilScore" value={formData.cibilScore} onChange={handleChange} required min="300" max="900" />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">State</label>
                    <select className="form-select" name="state" value={formData.state} onChange={handleChange}>
                      {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Property Area</label>
                    <select className="form-select" name="propertyArea" value={formData.propertyArea} onChange={handleChange}>
                      <option value="Urban">Urban</option>
                      <option value="Semi-Urban">Semi-Urban</option>
                      <option value="Rural">Rural</option>
                    </select>
                  </div>
                </div>

                <div className="d-flex justify-content-end border-top pt-4">
                  <button type="submit" className="btn btn-primary px-5 py-2 fw-bold" disabled={loading}>
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Analyzing Profile...</>
                    ) : (
                      'Check Eligibility'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanPredictionForm;
