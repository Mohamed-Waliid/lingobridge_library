import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './BookDetail.css';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cart } = useCart();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api.get(`/books/${id}`)
      .then(r => setBook(r.data))
      .catch(() => navigate('/books'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const inCart = cart.some(i => i.bookId === id);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    if (inCart) { navigate('/cart'); return; }
    setAdding(true);
    try {
      await addToCart(book.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } catch {}
    setAdding(false);
  };

  if (loading) return (
    <div className="book-detail-loading container">
      <div className="skeleton-card" style={{ height: '500px', marginTop: '7rem' }} />
    </div>
  );

  if (!book) return null;

  const langColors = {
    French: '#C8B4A0', Spanish: '#D4A853', Mandarin: '#C45A3A',
    German: '#7A8B6F', Italian: '#B8865C', Arabic: '#6A5A8C'
  };
  const langColor = langColors[book.language] || '#8B5E3C';

  return (
    <div className="book-detail-page">
      <div className="book-detail-hero" style={{ '--lang-color': langColor }}>
        <div className="container book-detail-layout">
          {/* Cover */}
          <div className="detail-cover-wrap">
            <div className="detail-cover" style={{ background: `linear-gradient(150deg, ${langColor}33, ${langColor}88)` }}>
              {book.cover
                ? <img src={`http://localhost:5000${book.cover}`} alt={book.title} />
                : (
                  <div className="detail-cover-inner">
                    <div className="detail-spine" style={{ background: langColor }} />
                    <div className="detail-cover-text">
                      <span className="detail-lang">{book.language}</span>
                      <h2 className="detail-cover-title">{book.title}</h2>
                      <span className="detail-cover-author">{book.author}</span>
                    </div>
                  </div>
                )
              }
            </div>
            {book.isFeatured && <span className="detail-featured">⭐ Featured Title</span>}
          </div>

          {/* Info */}
          <div className="detail-info">
            <div className="detail-badges">
              <span className="badge">{book.language}</span>
              <span className="badge">{book.genre}</span>
            </div>
            <h1 className="detail-title">{book.title}</h1>
            <p className="detail-author">by <em>{book.author}</em></p>

            {book.rating > 0 && (
              <div className="detail-rating">
                <div className="stars">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} style={{ color: s <= Math.round(book.rating) ? '#D4A853' : '#D4B896' }}>★</span>
                  ))}
                </div>
                <span className="rating-val">{book.rating.toFixed(1)}</span>
                <span className="rating-count">({book.reviews} reviews)</span>
              </div>
            )}

            <div className="detail-meta-row">
              {book.pages > 0 && <div className="meta-item"><span>Pages</span><strong>{book.pages}</strong></div>}
              <div className="meta-item"><span>Format</span><strong>eBook (PDF/EPUB)</strong></div>
              <div className="meta-item"><span>Language</span><strong>{book.language}</strong></div>
            </div>

            <p className="detail-description">{book.description}</p>

            <div className="detail-price-row">
              <span className="detail-price">${book.price.toFixed(2)}</span>
              <span className="detail-currency">USD</span>
            </div>

            <div className="detail-actions">
              <button
                className={`btn-primary add-btn ${adding ? 'loading' : ''} ${added ? 'success' : ''}`}
                onClick={handleAddToCart}
                disabled={adding}
              >
                {added ? '✓ Added to Cart!' : inCart ? '→ Go to Cart' : adding ? 'Adding...' : '🛒 Add to Cart'}
              </button>
              {book.previewText && (
                <button className="btn-secondary" onClick={() => setShowPreview(!showPreview)}>
                  {showPreview ? 'Hide Preview' : '👁 Read Preview'}
                </button>
              )}
            </div>

            <p className="detail-secure">🔐 Secure checkout via Paymob · Instant digital delivery</p>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      {showPreview && book.previewText && (
        <div className="preview-section container">
          <div className="preview-box">
            <div className="preview-header">
              <span className="section-label">Book Preview</span>
              <h3>Sample Chapter</h3>
              <div className="divider" />
            </div>
            <div className="preview-text">
              <p>{book.previewText}</p>
              <div className="preview-fade" />
            </div>
            <div className="preview-cta">
              <p>Enjoying the preview?</p>
              <button className="btn-primary" onClick={handleAddToCart}>Get the Full Book — ${book.price.toFixed(2)}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
