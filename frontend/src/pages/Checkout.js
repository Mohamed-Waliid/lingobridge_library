import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Checkout.css';

export default function Checkout() {
  const { cart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=billing, 2=payment iframe
  const [iframeUrl, setIframeUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [billing, setBilling] = useState({
    phone: '', street: '', building: '', floor: '',
    apartment: '', city: 'Cairo', state: 'Cairo',
    postalCode: '', country: 'EG'
  });

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleBillingSubmit = async (e) => {
    e.preventDefault();
    if (!billing.phone || !billing.street || !billing.city) {
      setError('Please fill in all required fields.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/payment/initiate', { billing });
      setIframeUrl(data.iframeUrl);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not initiate payment. Check your Paymob credentials.');
    }
    setLoading(false);
  };

  const set = (key, val) => setBilling(b => ({ ...b, [key]: val }));

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <div className="container">
          <span className="section-label">Secure Checkout</span>
          <h1>Complete Your Order</h1>
          <div className="checkout-steps">
            <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}>
              <span className="step-num">{step > 1 ? '✓' : '1'}</span>
              <span>Billing Info</span>
            </div>
            <div className="step-line" />
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <span className="step-num">2</span>
              <span>Payment</span>
            </div>
          </div>
        </div>
      </div>

      <div className="checkout-layout container">
        {/* Left: form or iframe */}
        <div className="checkout-main">
          {step === 1 && (
            <div className="billing-form-wrap">
              <h2>Billing Information</h2>
              {error && <div className="checkout-error">{error}</div>}
              <form className="billing-form" onSubmit={handleBillingSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input className="input-field" value={user.name.split(' ')[0]} disabled />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input className="input-field" value={user.name.split(' ').slice(1).join(' ') || '—'} disabled />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="input-field" value={user.email} disabled />
                </div>
                <div className="form-group">
                  <label>Phone Number <span className="required">*</span></label>
                  <input className="input-field" placeholder="+201012345678" value={billing.phone}
                    onChange={e => set('phone', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Street Address <span className="required">*</span></label>
                  <input className="input-field" placeholder="123 Tahrir Square" value={billing.street}
                    onChange={e => set('street', e.target.value)} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Building</label>
                    <input className="input-field" placeholder="Building No." value={billing.building}
                      onChange={e => set('building', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Floor</label>
                    <input className="input-field" placeholder="Floor No." value={billing.floor}
                      onChange={e => set('floor', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Apartment</label>
                    <input className="input-field" placeholder="Apt No." value={billing.apartment}
                      onChange={e => set('apartment', e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City <span className="required">*</span></label>
                    <input className="input-field" placeholder="Cairo" value={billing.city}
                      onChange={e => set('city', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>State</label>
                    <input className="input-field" placeholder="Cairo" value={billing.state}
                      onChange={e => set('state', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Postal Code</label>
                    <input className="input-field" placeholder="11511" value={billing.postalCode}
                      onChange={e => set('postalCode', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <select className="input-field" value={billing.country} onChange={e => set('country', e.target.value)}>
                    <option value="EG">Egypt</option>
                    <option value="SA">Saudi Arabia</option>
                    <option value="AE">United Arab Emirates</option>
                    <option value="KW">Kuwait</option>
                    <option value="QA">Qatar</option>
                    <option value="BH">Bahrain</option>
                    <option value="JO">Jordan</option>
                    <option value="LB">Lebanon</option>
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary checkout-submit" disabled={loading}>
                  {loading ? 'Preparing Payment...' : '🔐 Continue to Payment'}
                </button>
              </form>
            </div>
          )}

          {step === 2 && iframeUrl && (
            <div className="payment-iframe-wrap">
              <h2>Secure Payment via Paymob</h2>
              <p className="iframe-note">Complete your payment below. Your transaction is protected by Paymob's secure gateway.</p>
              <div className="iframe-container">
                <iframe
                  src={iframeUrl}
                  title="Paymob Payment"
                  className="paymob-iframe"
                  frameBorder="0"
                  allow="payment"
                />
              </div>
              <div className="paymob-badges">
                <span>🔒 256-bit SSL</span>
                <span>🛡️ PCI DSS Compliant</span>
                <span>💳 Visa / Mastercard / Meeza</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <div className="checkout-summary">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {cart.map(item => (
              <div key={item.bookId} className="summary-item">
                <div className="summary-item-info">
                  <span className="summary-item-title">{item.book.title}</span>
                  <span className="summary-item-author">by {item.book.author}</span>
                </div>
                <div className="summary-item-right">
                  <span className="summary-qty">×{item.quantity}</span>
                  <span className="summary-price">${(item.book.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="summary-divider" />
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <span className="free-tag">Free (Digital)</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-total-row">
            <span>Total (USD)</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="paymob-trust">
            <div className="trust-badge">
              <span>🔐</span>
              <div>
                <strong>Secured by Paymob</strong>
                <p>Bank-grade encryption on all transactions</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
