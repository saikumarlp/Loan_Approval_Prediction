import React from 'react';
import { useAuth } from '../context/AuthContext';
import { loanService } from '../services/loanService';

const Profile = () => {
  const { user } = useAuth();
  
  const apps = loanService.getApplications(user?.id);
  const totalApps = apps.length;
  const approvedApps = apps.filter(a => a.status === 'Approved').length;

  if (!user) return null;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-primary text-white py-4 px-4 d-flex align-items-center gap-3">
              <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold fs-3" style={{ width: '60px', height: '60px' }}>
                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
              </div>
              <div>
                <h4 className="mb-0 fw-bold">{user.firstName} {user.lastName}</h4>
                <p className="mb-0 text-white-50">Member since {new Date(user.createdAt).getFullYear()}</p>
              </div>
            </div>
            
            <div className="card-body p-4 p-md-5">
              <h6 className="fw-bold mb-4 text-uppercase text-muted border-bottom pb-2">Contact Information</h6>
              <div className="row mb-4">
                <div className="col-sm-4 text-muted">Email Address</div>
                <div className="col-sm-8 fw-semibold">{user.email}</div>
              </div>
              
              <h6 className="fw-bold mb-4 mt-5 text-uppercase text-muted border-bottom pb-2">Account Overview</h6>
              <div className="row text-center mt-4">
                <div className="col-4">
                  <h3 className="fw-bold text-primary mb-1">{totalApps}</h3>
                  <span className="text-muted small text-uppercase">Total Apps</span>
                </div>
                <div className="col-4">
                  <h3 className="fw-bold text-success mb-1">{approvedApps}</h3>
                  <span className="text-muted small text-uppercase">Approved</span>
                </div>
                <div className="col-4">
                  <h3 className="fw-bold text-danger mb-1">{totalApps - approvedApps}</h3>
                  <span className="text-muted small text-uppercase">Rejected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
