import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="container py-5">
      <div className="row align-items-center mb-5">
        <div className="col-lg-6">
          <h1 className="display-4 fw-bold text-primary mb-3">
            Intelligent Loan Decisions
          </h1>
          <p className="lead text-muted mb-4">
            NexusBank Prediction System utilizes advanced data analysis to provide instant, highly accurate loan approval estimations. Professional. Fast. Reliable.
          </p>
          {user ? (
            <Link to="/predict" className="btn btn-primary btn-lg">
              Start New Application <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary btn-lg">
              Open an Account <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          )}
        </div>
        <div className="col-lg-6 mt-5 mt-lg-0">
          <div className="card shadow-sm border-0 bg-light">
            <div className="card-body p-5">
              <h3 className="h4 mb-4 text-dark border-bottom pb-2">
                <i className="bi bi-shield-check text-success me-2"></i>
                Why Choose NexusBank?
              </h3>
              <ul className="list-unstyled mb-0">
                <li className="mb-3 d-flex align-items-start">
                  <i className="bi bi-check-circle-fill text-primary mt-1 me-3"></i>
                  <div>
                    <strong>Instant Decisions</strong>
                    <p className="text-muted small mb-0">Get immediate preliminary approval odds based on your profile.</p>
                  </div>
                </li>
                <li className="mb-3 d-flex align-items-start">
                  <i className="bi bi-check-circle-fill text-primary mt-1 me-3"></i>
                  <div>
                    <strong>Secure & Private</strong>
                    <p className="text-muted small mb-0">Your financial data is processed with the highest security standards.</p>
                  </div>
                </li>
                <li className="d-flex align-items-start">
                  <i className="bi bi-check-circle-fill text-primary mt-1 me-3"></i>
                  <div>
                    <strong>Transparent Process</strong>
                    <p className="text-muted small mb-0">Clear requirements and instant feedback on your application status.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
