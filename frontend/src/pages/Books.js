import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import BookCard from '../components/BookCard';
import './Books.css';

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState({ languages: [], genres: [] });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const language = searchParams.get('language') || '';
  const genre = searchParams.get('genre') || '';
  const sort = searchParams.get('sort') || 'newest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (language) params.language = language;
      if (genre) params.genre = genre;
      if (sort) params.sort = sort;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      const { data } = await api.get('/books', { params });
      setBooks(data);
    } catch {}
    setLoading(false);
  }, [search, language, genre, sort, minPrice, maxPrice]);

  useEffect(() => {
    api.get('/books/meta').then(r => setMeta(r.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({});

  const hasFilters = search || language || genre || minPrice || maxPrice;

  return (
    <div className="books-page">
      <div className="books-header">
        <div className="container">
          <span className="section-label">Our Collection</span>
          <h1 className="books-page-title">Book Catalogue</h1>
          <p className="books-page-desc">Explore our full library of curated language learning ebooks.</p>
        </div>
      </div>

      <div className="books-layout container">
        {/* Sidebar Filters */}
        <aside className="filter-sidebar">
          <div className="filter-header">
            <h3>Filters</h3>
            {hasFilters && <button className="clear-filters" onClick={clearFilters}>Clear All</button>}
          </div>

          {/* Search */}
          <div className="filter-group">
            <label className="filter-label">Search</label>
            <input
              type="text"
              className="input-field"
              placeholder="Title, author..."
              value={search}
              onChange={e => setParam('search', e.target.value)}
            />
          </div>

          {/* Language */}
          <div className="filter-group">
            <label className="filter-label">Language</label>
            <select className="input-field" value={language} onChange={e => setParam('language', e.target.value)}>
              <option value="">All Languages</option>
              {meta.languages.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          {/* Genre */}
          <div className="filter-group">
            <label className="filter-label">Genre</label>
            <select className="input-field" value={genre} onChange={e => setParam('genre', e.target.value)}>
              <option value="">All Genres</option>
              {meta.genres.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <label className="filter-label">Price Range (USD)</label>
            <div className="price-range">
              <input type="number" className="input-field" placeholder="Min" value={minPrice}
                onChange={e => setParam('minPrice', e.target.value)} min="0" />
              <span className="price-sep">–</span>
              <input type="number" className="input-field" placeholder="Max" value={maxPrice}
                onChange={e => setParam('maxPrice', e.target.value)} min="0" />
            </div>
          </div>

          {/* Sort */}
          <div className="filter-group">
            <label className="filter-label">Sort By</label>
            <select className="input-field" value={sort} onChange={e => setParam('sort', e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </aside>

        {/* Books Grid */}
        <main className="books-main">
          <div className="results-bar">
            <span className="results-count">{books.length} book{books.length !== 1 ? 's' : ''} found</span>
            {hasFilters && (
              <div className="active-filters">
                {language && <span className="filter-tag">{language} <button onClick={() => setParam('language','')}>×</button></span>}
                {genre && <span className="filter-tag">{genre} <button onClick={() => setParam('genre','')}>×</button></span>}
                {search && <span className="filter-tag">"{search}" <button onClick={() => setParam('search','')}>×</button></span>}
              </div>
            )}
          </div>

          {loading ? (
            <div className="catalogue-grid">
              {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-card" style={{height:'360px'}} />)}
            </div>
          ) : books.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📭</span>
              <h3>No books found</h3>
              <p>Try adjusting your filters or search terms.</p>
              <button className="btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <div className="catalogue-grid">
              {books.map(book => <BookCard key={book.id} book={book} />)}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
