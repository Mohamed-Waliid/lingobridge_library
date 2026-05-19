import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './BookCard.css';

const LANGUAGE_COLORS = {
  French: '#C8B4A0',
  Spanish: '#D4A853',
  Mandarin: '#C45A3A',
  German: '#7A8B6F',
  Italian: '#B8865C',
  Arabic: '#6A5A8C',
};

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { window.location.href = '/login'; return; }
    try { await addToCart(book.id); } catch {}
  };

  const langColor = LANGUAGE_COLORS[book.language] || '#8B5E3C';

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-cover" style={{ background: `linear-gradient(160deg, ${langColor}22, ${langColor}55)` }}>
        {book.cover
          ? <img src={`http://localhost:5000${book.cover}`} alt={book.title} />
          : (
            <div className="cover-placeholder">
              <div className="cover-spine" style={{ background: langColor }}></div>
              <div className="cover-title-area">
                <span className="cover-lang">{book.language}</span>
                <span className="cover-book-title">{book.title}</span>
                <span className="cover-author">{book.author}</span>
              </div>
            </div>
          )
        }
        {book.isFeatured && <span className="featured-tag">Featured</span>}
      </div>
      <div className="book-info">
        <span className="book-genre">{book.genre}</span>
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <div className="book-meta">
          {book.rating > 0 && (
            <span className="book-rating">★ {book.rating.toFixed(1)} ({book.reviews})</span>
          )}
          <span className="book-pages">{book.pages} pp</span>
        </div>
        <div className="book-footer">
          <span className="book-price">${book.price.toFixed(2)}</span>
          <button className="add-cart-btn" onClick={handleAddToCart}>Add to Cart</button>
        </div>
      </div>
    </Link>
  );
}
