import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

export default function Cart() {
  const { cart, total, removeFromCart, updateQuantity, checkout } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkingOut, setCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (!user) { navigate('/login'); return; }
    setCheckingOut(true);
    try {
      const order = await checkout();
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed.');
    }
    setCheckingOut(false);
  };

  if (cart.length === 0) return (
    <div className="cart-page">
      <div className="cart-header">
        <div className="container">
          <span className="section-label">Your</span>
          <h1>Shopping Cart</h1>
        </div>
      </div>
      <div className="cart-empty container">
        <span className="empty-icon">🛒</span>
        <h3>Your cart is empty</h3>
        <p>Discover our collection and find your next language learning companion.</p>
        <Link to="/books" className="btn-primary">Browse Books</Link>
      </div>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="cart-header">
        <div className="container">
          <span className="section-label">Your</span>
          <h1>Shopping Cart</h1>
          <p>{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="cart-layout container">
        {/* Items */}
        <div className="cart-items">
          {cart.map(item => (
            <div key={item.bookId} className="cart-item">
              <div className="cart-item-cover">
                {item.book.cover
                  ? <img src={`http://localhost:5000${item.book.cover}`} alt={item.book.title} />
                  : <div className="cart-cover-placeholder">📖</div>
                }
              </div>
              <div className="cart-item-info">
                <Link to={`/books/${item.bookId}`} className="cart-item-title">{item.book.title}</Link>
                <span className="cart-item-author">by {item.book.author}</span>
                <span className="cart-item-lang">{item.book.language} · {item.book.genre}</span>
                <div className="cart-item-actions">
                  <div className="qty-control">
                    <button onClick={() => updateQuantity(item.bookId, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.bookId, item.quantity + 1)}>+</button>
                  </div>
                  <button className="remove-btn" onClick={() => removeFromCart(item.bookId)}>Remove</button>
                </div>
              </div>
              <div className="cart-item-price">
                ${(item.book.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-lines">
            {cart.map(item => (
              <div key={item.bookId} className="summary-line">
                <span>{item.book.title} × {item.quantity}</span>
                <span>${(item.book.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="summary-divider" />
          <div className="summary-total">
            <span>Total</span>
            <span>${total.toFixed(2)} USD</span>
          </div>
          <div className="paymob-note">
            <span className="paymob-icon">🔐</span>
            <span>Secure payment via <strong>Paymob</strong></span>
          </div>
          <button className="btn-primary checkout-btn" onClick={handleCheckout} disabled={checkingOut}>
            {checkingOut ? 'Processing...' : '💳 Proceed to Checkout'}
          </button>
          <Link to="/books" className="continue-shopping">← Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
