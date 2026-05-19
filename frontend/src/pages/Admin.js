import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Admin.css';

const EMPTY_BOOK = {
  title: '', author: '', language: '', genre: '',
  price: '', description: '', previewText: '', pages: '', isFeatured: false
};

export default function Admin() {
  const { user, isAdmin } = useAuth();
  if (!user || !isAdmin) return <Navigate to="/" replace />;

  const [tab, setTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [form, setForm] = useState(EMPTY_BOOK);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchBooks = () => api.get('/books').then(r => setBooks(r.data)).catch(() => {});
  const fetchOrders = () => api.get('/orders').then(r => setOrders(r.data)).catch(() => {});

  useEffect(() => {
    Promise.all([fetchBooks(), fetchOrders()]).finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setEditBook(null); setForm(EMPTY_BOOK); setCoverFile(null); setShowForm(true); setMsg(''); };
  const openEdit = (b) => {
    setEditBook(b);
    setForm({ title: b.title, author: b.author, language: b.language, genre: b.genre,
      price: b.price, description: b.description, previewText: b.previewText,
      pages: b.pages, isFeatured: b.isFeatured });
    setCoverFile(null);
    setShowForm(true);
    setMsg('');
  };
  const closeForm = () => { setShowForm(false); setEditBook(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('cover', coverFile);
      if (editBook) {
        await api.put(`/books/${editBook.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMsg('Book updated successfully!');
      } else {
        await api.post('/books', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMsg('Book published successfully!');
      }
      await fetchBooks();
      setTimeout(() => { closeForm(); setMsg(''); }, 1200);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Save failed.');
    }
    setSaving(false);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/books/${id}`);
      await fetchBooks();
    } catch {}
  };

  const stats = {
    totalBooks: books.length,
    featured: books.filter(b => b.isFeatured).length,
    totalOrders: orders.length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    revenue: orders.filter(o => o.status === 'confirmed').reduce((s, o) => s + (o.total || 0), 0)
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div className="container">
          <span className="section-label">Admin Panel</span>
          <h1>LingoBridge Dashboard</h1>
        </div>
      </div>

      <div className="container admin-body">
        {/* Stats */}
        <div className="admin-stats">
          {[
            { icon: '📚', label: 'Total Books', val: stats.totalBooks },
            { icon: '⭐', label: 'Featured', val: stats.featured },
            { icon: '🛒', label: 'Orders', val: stats.totalOrders },
            { icon: '✓', label: 'Confirmed', val: stats.confirmed },
            { icon: '💰', label: 'Revenue (USD)', val: `$${stats.revenue.toFixed(2)}` },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <span className="stat-icon">{s.icon}</span>
              <span className="stat-val">{s.val}</span>
              <span className="stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>📚 Books</button>
          <button className={`admin-tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>🛒 Orders</button>
        </div>

        {/* Books Tab */}
        {tab === 'books' && (
          <div className="admin-section">
            <div className="section-toolbar">
              <h2>Manage Books</h2>
              <button className="btn-primary" onClick={openCreate}>+ Publish New Book</button>
            </div>

            {loading ? <div className="admin-loading">Loading...</div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Language</th>
                      <th>Genre</th>
                      <th>Price</th>
                      <th>Featured</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map(b => (
                      <tr key={b.id}>
                        <td className="td-title">{b.title}</td>
                        <td>{b.author}</td>
                        <td><span className="lang-badge">{b.language}</span></td>
                        <td className="td-genre">{b.genre}</td>
                        <td className="td-price">${b.price.toFixed(2)}</td>
                        <td>{b.isFeatured ? <span className="yes-badge">Yes</span> : <span className="no-badge">No</span>}</td>
                        <td>
                          <div className="row-actions">
                            <button className="edit-btn" onClick={() => openEdit(b)}>Edit</button>
                            <button className="del-btn" onClick={() => handleDelete(b.id, b.title)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="admin-section">
            <div className="section-toolbar">
              <h2>All Orders</h2>
              <span className="orders-count">{orders.length} total</span>
            </div>
            {loading ? <div className="admin-loading">Loading...</div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total (USD)</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td className="td-mono">#{o.id.slice(0, 8).toUpperCase()}</td>
                        <td>
                          <div className="customer-cell">
                            <span>{o.userName}</span>
                            <span className="customer-email">{o.userEmail}</span>
                          </div>
                        </td>
                        <td>{o.items.length} book{o.items.length !== 1 ? 's' : ''}</td>
                        <td className="td-price">${o.total?.toFixed(2)}</td>
                        <td>
                          <span className={`status-pill ${o.status === 'confirmed' ? 'confirmed' : o.status === 'payment_failed' ? 'failed' : 'pending'}`}>
                            {o.status?.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="td-date">{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Book Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editBook ? 'Edit Book' : 'Publish New Book'}</h3>
              <button className="modal-close" onClick={closeForm}>✕</button>
            </div>
            {msg && <div className={`modal-msg ${msg.includes('success') ? 'success' : 'error'}`}>{msg}</div>}
            <form className="book-form" onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label>Title *</label>
                  <input className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Author *</label>
                  <input className="input-field" value={form.author} onChange={e => setForm({...form, author: e.target.value})} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Language</label>
                  <input className="input-field" placeholder="e.g. French" value={form.language} onChange={e => setForm({...form, language: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Genre</label>
                  <input className="input-field" placeholder="e.g. Language Learning" value={form.genre} onChange={e => setForm({...form, genre: e.target.value})} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (USD) *</label>
                  <input type="number" step="0.01" min="0" className="input-field" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Pages</label>
                  <input type="number" min="0" className="input-field" value={form.pages} onChange={e => setForm({...form, pages: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Preview Text (first chapter excerpt)</label>
                <textarea className="input-field" rows={3} value={form.previewText} onChange={e => setForm({...form, previewText: e.target.value})} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Cover Image</label>
                  <input type="file" accept="image/*" className="input-field file-input" onChange={e => setCoverFile(e.target.files[0])} />
                </div>
                <div className="form-group featured-group">
                  <label>Featured Book</label>
                  <label className="toggle">
                    <input type="checkbox" checked={form.isFeatured} onChange={e => setForm({...form, isFeatured: e.target.checked})} />
                    <span className="toggle-slider" />
                    <span>{form.isFeatured ? 'Yes' : 'No'}</span>
                  </label>
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={closeForm}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editBook ? 'Update Book' : 'Publish Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
