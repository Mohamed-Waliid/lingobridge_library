import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import './MyOrders.css';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my')
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusLabel = {
    confirmed: { text: 'Confirmed', cls: 'confirmed' },
    pending_payment: { text: 'Pending Payment', cls: 'pending' },
    payment_failed: { text: 'Payment Failed', cls: 'failed' },
    pending: { text: 'Processing', cls: 'pending' },
  };

  return (
    <div className="orders-page">
      <div className="orders-header">
        <div className="container">
          <span className="section-label">Your Account</span>
          <h1>My Library</h1>
          <p>All your purchased ebooks in one place.</p>
        </div>
      </div>

      <div className="orders-content container">
        {loading ? (
          <div className="orders-loading">
            {[1, 2, 3].map(i => <div key={i} className="skeleton-card" style={{ height: '160px' }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <span>📭</span>
            <h3>No orders yet</h3>
            <p>Start exploring our catalogue and find your first language companion.</p>
            <Link to="/books" className="btn-primary">Browse Books</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const s = statusLabel[order.status] || { text: order.status, cls: 'pending' };
              return (
                <div key={order.id} className="order-card">
                  <div className="order-card-header">
                    <div className="order-card-meta">
                      <span className="order-card-id">Order #{order.id.slice(0, 8).toUpperCase()}</span>
                      <span className="order-card-date">
                        {new Date(order.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="order-card-right">
                      <span className={`status-pill ${s.cls}`}>{s.text}</span>
                      <span className="order-card-total">${order.total?.toFixed(2)} USD</span>
                    </div>
                  </div>
                  <div className="order-card-items">
                    {order.items.map((item, i) => (
                      <div key={i} className="order-book-row">
                        <span className="order-book-icon">📖</span>
                        <div className="order-book-info">
                          <span className="order-book-title">{item.title}</span>
                          <span className="order-book-author">by {item.author}</span>
                        </div>
                        <div className="order-book-price">
                          <span>×{item.quantity}</span>
                          <span>${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {order.status === 'confirmed' && (
                    <div className="order-card-footer">
                      <span className="download-note">✓ Digital delivery ready — check your email for access links.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
