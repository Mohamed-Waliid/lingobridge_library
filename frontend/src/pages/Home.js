import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import BookCard from '../components/BookCard';
import './Home.css';

const LANGUAGES = [
  { name: 'French', flag: '🇫🇷' },
  { name: 'Spanish', flag: '🇪🇸' },
  { name: 'Mandarin', flag: '🇨🇳' },
  { name: 'German', flag: '🇩🇪' },
  { name: 'Italian', flag: '🇮🇹' },
  { name: 'Arabic', flag: '🇸🇦' },
];

const STATS = [
  { value: '50+', label: 'Languages Covered' },
  { value: '200+', label: 'Curated Titles' },
  { value: '10K+', label: 'Happy Readers' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/books/featured')
      .then(r => setFeatured(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-pattern" />
        </div>
        <div className="hero-content container">
          <div className="hero-text">
            <span className="section-label">Welcome to</span>
            <h1 className="hero-title">
              LingoBridge
              <br />
              <em>Library</em>
            </h1>
            <p className="hero-desc">
              A curated collection of premium language learning ebooks, crafted with intention and published exclusively for our community of devoted language enthusiasts.
            </p>
            <div className="hero-actions">
              <Link to="/books" className="btn-primary">Browse Catalogue</Link>
              <Link to="/register" className="btn-secondary">Join for Free</Link>
            </div>
            <div className="hero-stats">
              {STATS.map(s => (
                <div key={s.label} className="stat">
                  <span className="stat-value">{s.value}</span>
                  <span className="stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-visual">
            <div className="book-stack">
              {['#C8B4A0', '#D4A853', '#C45A3A', '#7A8B6F', '#B8865C'].map((c, i) => (
                <div key={i} className="stacked-book" style={{
                  background: `linear-gradient(135deg, ${c}33, ${c}77)`,
                  transform: `rotate(${(i - 2) * 6}deg) translateY(${i * 4}px)`,
                  zIndex: 5 - i,
                }}>
                  <div className="stacked-spine" style={{ background: c }} />
                </div>
              ))}
              <div className="stack-shadow" />
            </div>
          </div>
        </div>
      </section>

      {/* Language Tiles */}
      <section className="languages-section container">
        <span className="section-label">Browse by Language</span>
        <h2 className="section-title">Choose Your Journey</h2>
        <div className="divider" />
        <div className="language-grid">
          {LANGUAGES.map(lang => (
            <Link to={`/books?language=${lang.name}`} key={lang.name} className="lang-tile">
              <span className="lang-flag">{lang.flag}</span>
              <span className="lang-name">{lang.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      <section className="featured-section container">
        <span className="section-label">Handpicked</span>
        <h2 className="section-title">Featured Titles</h2>
        <div className="divider" />
        {loading ? (
          <div className="loading-grid">
            {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
          </div>
        ) : (
          <div className="books-grid">
            {featured.map(book => <BookCard key={book.id} book={book} />)}
          </div>
        )}
        <div className="see-all">
          <Link to="/books" className="btn-secondary">View Full Catalogue</Link>
        </div>
      </section>

      {/* Why LingoBridge */}
      <section className="why-section">
        <div className="container">
          <span className="section-label">Our Promise</span>
          <h2 className="section-title">Why LingoBridge?</h2>
          <div className="divider" />
          <div className="why-grid">
            {[
              { icon: '✒️', title: 'Expert Authors', desc: 'Every book is written by certified linguists and language educators with decades of experience.' },
              { icon: '📖', title: 'Preview Before Purchase', desc: 'Read the first chapter of every title before committing, so you know it fits your learning style.' },
              { icon: '🔐', title: 'Secure Payments', desc: 'All transactions are processed securely through Paymob, supporting cards and local payment methods.' },
              { icon: '🌍', title: 'Any Device', desc: 'Your purchased ebooks are yours forever — download and read on any device, anytime.' },
            ].map(f => (
              <div key={f.title} className="why-card">
                <span className="why-icon">{f.icon}</span>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
