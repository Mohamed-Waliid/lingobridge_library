import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner container">
        <div className="footer-brand">
          <div className="footer-logo">
            <span>📚</span>
            <div>
              <span className="footer-logo-main">LingoBridge</span>
              <span className="footer-logo-sub">Library</span>
            </div>
          </div>
          <p className="footer-tagline">Curated language ebooks, published with care for the love of learning.</p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/books">All Books</Link>
            <Link to="/books?language=French">French</Link>
            <Link to="/books?language=Spanish">Spanish</Link>
            <Link to="/books?language=Mandarin">Mandarin</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Join Now</Link>
            <Link to="/my-orders">My Library</Link>
            <Link to="/cart">Cart</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom container">
        <p>© {new Date().getFullYear()} LingoBridge Library. All rights reserved.</p>
        <p className="footer-payments">Payments secured by <strong>Paymob</strong></p>
      </div>
    </footer>
  );
}
