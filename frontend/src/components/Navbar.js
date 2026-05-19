import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount }             = useCart();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [scrolled, setScrolled]   = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location]);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner container">

        <Link to="/" className="nav-logo">
          <span className="logo-icon">📚</span>
          <div className="logo-text">
            <span className="logo-main">LingoBridge</span>
            <span className="logo-sub">Library</span>
          </div>
        </Link>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/books"   className="nav-link">Catalogue</Link>
          {user    && <Link to="/my-orders" className="nav-link">My Library</Link>}
          {isAdmin && <Link to="/admin"     className="nav-link admin-link">⚙ Admin</Link>}
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/cart" className="cart-btn">
                🛒 {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
              <span className="user-name">Hello, {user.name.split(' ')[0]}</span>
              <button className="btn-secondary sign-out" onClick={() => { logout(); navigate('/'); }}>
                Sign Out
              </button>
            </>
          ) : (
            <div className="auth-btns">
              <Link to="/login"    className="btn-secondary nav-auth">Sign In</Link>
              <Link to="/register" className="btn-primary  nav-auth">Join Free</Link>
            </div>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(o => !o)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

      </div>
    </nav>
  );
}
