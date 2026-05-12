import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { loanService } from '../services/loanService';
import Alert from '../components/Alert';

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const History = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      loadApplications();
    }
  }, [user]);

  const loadApplications = () => {
    const apps = loanService.getApplications(user.id);
    setApplications(apps.sort((a, b) => new Date(b.dateApplied) - new Date(a.dateApplied)));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this application record?')) {
      loanService.deleteApplication(id);
      setMessage({ type: 'success', text: 'Application record deleted successfully.' });
      loadApplications();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const searchLower = searchTerm.toLowerCase();
      return (
        app.loanPurpose.toLowerCase().includes(searchLower) ||
        app.status.toLowerCase().includes(searchLower) ||
        new Date(app.dateApplied).toLocaleDateString().includes(searchLower)
      );
    });
  }, [applications, searchTerm]);

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <h3 className="fw-bold mb-0">Application History</h3>
        <div className="position-relative" style={{ maxWidth: '300px', width: '100%' }}>
          <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
          <input 
            type="text" 
            className="form-control ps-5" 
            placeholder="Search purpose, status, date..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          {filteredApplications.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th className="px-4 py-3">Date Applied</th>
                    <th className="py-3">Amount</th>
                    <th className="py-3">CIBIL</th>
                    <th className="py-3">Purpose</th>
                    <th className="py-3">Confidence</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-end px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map(app => (
                    <tr key={app.id}>
                      <td className="px-4 py-3 text-muted">{new Date(app.dateApplied).toLocaleDateString()}</td>
                      <td className="py-3 fw-semibold text-nowrap">{formatINR(app.loanAmount)}</td>
                      <td className="py-3">{app.cibilScore}</td>
                      <td className="py-3">{app.loanPurpose}</td>
                      <td className="py-3">
                        <div className="d-flex align-items-center" style={{ minWidth: '100px' }}>
                          <div className="progress flex-grow-1 me-2" style={{ height: '6px' }}>
                            <div 
                              className={`progress-bar ${app.status === 'Approved' ? 'bg-success' : 'bg-danger'}`} 
                              role="progressbar" 
                              style={{ width: `${app.confidence}%` }} 
                            ></div>
                          </div>
                          <span className="small text-muted">{app.confidence}%</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`badge ${app.status === 'Approved' ? 'bg-success' : 'bg-danger'}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3 text-end px-4">
                        <button 
                          onClick={() => handleDelete(app.id)}
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Record"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-search fs-1 d-block mb-3"></i>
              <p>No applications found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;
