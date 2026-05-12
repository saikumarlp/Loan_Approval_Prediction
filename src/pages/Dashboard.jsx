import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loanService } from '../services/loanService';

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    rejected: 0,
    recent: []
  });

  useEffect(() => {
    if (user) {
      const apps = loanService.getApplications(user.id);
      const approvedCount = apps.filter(a => a.status === 'Approved').length;
      
      setStats({
        total: apps.length,
        approved: approvedCount,
        rejected: apps.length - approvedCount,
        recent: apps.sort((a, b) => new Date(b.dateApplied) - new Date(a.dateApplied)).slice(0, 5)
      });
    }
  }, [user]);

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <h2 className="fw-bold mb-0">Welcome back, {user?.firstName}</h2>
        <Link to="/predict" className="btn btn-primary">
          <i className="bi bi-plus-circle me-2"></i>New Application
        </Link>
      </div>

      <div className="row mb-5">
        <div className="col-md-4 mb-4 mb-md-0">
          <div className="card shadow-sm border-0 border-start border-4 border-primary h-100">
            <div className="card-body py-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted text-uppercase fw-semibold mb-2">Total Applications</h6>
                  <h2 className="mb-0 fw-bold">{stats.total}</h2>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <i className="bi bi-file-earmark-text fs-3 text-primary"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4 mb-md-0">
          <div className="card shadow-sm border-0 border-start border-4 border-success h-100">
            <div className="card-body py-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted text-uppercase fw-semibold mb-2">Approved</h6>
                  <h2 className="mb-0 fw-bold">{stats.approved}</h2>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded">
                  <i className="bi bi-check-circle fs-3 text-success"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 border-start border-4 border-danger h-100">
            <div className="card-body py-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted text-uppercase fw-semibold mb-2">Rejected</h6>
                  <h2 className="mb-0 fw-bold">{stats.rejected}</h2>
                </div>
                <div className="bg-danger bg-opacity-10 p-3 rounded">
                  <i className="bi bi-x-circle fs-3 text-danger"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Recent Applications</h5>
          <Link to="/history" className="btn btn-sm btn-outline-primary">View All</Link>
        </div>
        <div className="card-body p-0">
          {stats.recent.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="py-3">Amount</th>
                    <th className="py-3">Term</th>
                    <th className="py-3">Purpose</th>
                    <th className="py-3 text-end px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent.map(app => (
                    <tr key={app.id}>
                      <td className="px-4 py-3 text-muted">{new Date(app.dateApplied).toLocaleDateString()}</td>
                      <td className="py-3 fw-semibold">{formatINR(app.loanAmount)}</td>
                      <td className="py-3">{app.loanTerm} Months</td>
                      <td className="py-3">{app.loanPurpose}</td>
                      <td className="py-3 text-end px-4">
                        <span className={`badge ${app.status === 'Approved' ? 'bg-success' : 'bg-danger'}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-inbox fs-1 d-block mb-3"></i>
              <p>No recent applications found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
