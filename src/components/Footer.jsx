import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-top py-4 mt-auto">
      <div className="container text-center text-muted">
        <p className="mb-0 small">
          &copy; {new Date().getFullYear()} NexusBank Prediction System. All rights reserved.
        </p>
        <p className="small mb-0 mt-1">
          <i className="bi bi-shield-lock me-1"></i>
          Secure & Confidential. Not a real bank. For demonstration purposes only.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
