import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './OrderSuccess.css';

export default function OrderFailed() {
  const navigate = useNavigate();
  return (
    <div className="success-page">
      <div className="success-container container">
        <div className="success-card">
          <div className="success-icon-wrap">
            <div className="success-icon" style={{ borderColor: '#EF4444', color: '#EF4444' }}>✕</div>
          </div>
          <span className="section-label" style={{ color: '#EF4444' }}>Payment Failed</span>
          <h1 className="success-title">Payment Unsuccessful</h1>
          <div className="divider" style={{ margin: '0.75rem auto' }} />
          <p className="success-desc">
            Your payment could not be processed. No charges have been made. Please check your card details and try again, or use a different payment method.
          </p>
          <div className="success-actions">
            <button className="btn-primary" onClick={() => navigate('/checkout')}>Try Again</button>
            <Link to="/cart" className="btn-secondary">Back to Cart</Link>
          </div>
          <p className="success-footer-note">Need help? Contact us — we're here to assist.</p>
        </div>
      </div>
    </div>
  );
}
