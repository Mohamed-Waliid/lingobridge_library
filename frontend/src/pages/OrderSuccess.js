import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) { setLoading(false); return; }
    api.get(`/payment/order/${orderId}`)
      .then(r => setOrder(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId]);

  return (
    <div className="success-page">
      <div className="success-container container">
        <div className="success-card">
          <div className="success-icon-wrap">
            <div className="success-icon">✓</div>
            <div className="success-rings">
              <div className="ring ring-1" />
              <div className="ring ring-2" />
            </div>
          </div>

          <span className="section-label">Payment Confirmed</span>
          <h1 className="success-title">Thank You for Your Purchase!</h1>
          <div className="divider" style={{ margin: '0.75rem auto' }} />
          <p className="success-desc">
            Your order has been confirmed and your ebooks are ready. Check your registered email for download instructions.
          </p>

          {loading && <div className="success-loading">Loading order details...</div>}

          {order && (
            <div className="order-detail-box">
              <div className="order-detail-header">
                <span className="section-label">Order Details</span>
                <span className="order-id-tag">#{order.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="order-items">
                {order.items.map((item, i) => (
                  <div key={i} className="order-item-row">
                    <span className="order-item-name">📖 {item.title}</span>
                    <span className="order-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="order-total-row">
                <strong>Total Paid</strong>
                <strong>${order.total?.toFixed(2)} USD</strong>
              </div>
              <div className="order-status-row">
                <span className={`order-status ${order.status}`}>{order.status.replace('_', ' ')}</span>
                <span className="order-date">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          )}

          <div className="success-actions">
            <Link to="/my-orders" className="btn-primary">📚 View My Library</Link>
            <Link to="/books" className="btn-secondary">Browse More Books</Link>
          </div>

          <p className="success-footer-note">
            🔐 Payment processed securely by <strong>Paymob</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
