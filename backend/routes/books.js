const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { store, uuidv4 } = require('../models/store');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '../uploads/covers');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename:    (_, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET all books (public) — search & filter
router.get('/', (req, res) => {
  let books = [...store.books];
  const { search, language, genre, minPrice, maxPrice, sort } = req.query;

  if (search) {
    const q = search.toLowerCase();
    books = books.filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q)
    );
  }
  if (language) books = books.filter(b => b.language === language);
  if (genre)    books = books.filter(b => b.genre === genre);
  if (minPrice) books = books.filter(b => b.price >= parseFloat(minPrice));
  if (maxPrice) books = books.filter(b => b.price <= parseFloat(maxPrice));

  if (sort === 'price_asc')  books.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') books.sort((a, b) => b.price - a.price);
  if (sort === 'rating')     books.sort((a, b) => b.rating - a.rating);
  if (sort === 'newest')     books.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json(books);
});

// GET featured
router.get('/featured', (_, res) => res.json(store.books.filter(b => b.isFeatured)));

// GET languages & genres (filter metadata)
router.get('/meta', (_, res) => {
  const languages = [...new Set(store.books.map(b => b.language))];
  const genres    = [...new Set(store.books.map(b => b.genre))];
  res.json({ languages, genres });
});

// GET single book
router.get('/:id', (req, res) => {
  const book = store.books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  res.json(book);
});

// POST create (admin)
router.post('/', adminOnly, upload.single('cover'), (req, res) => {
  const { title, author, language, genre, price, description, previewText, pages, isFeatured } = req.body;
  if (!title || !author || !price)
    return res.status(400).json({ message: 'Title, author, and price are required.' });

  const book = {
    id: uuidv4(),
    title, author,
    language:    language || 'Unknown',
    genre:       genre || 'General',
    price:       parseFloat(price),
    description: description || '',
    cover:       req.file ? `/uploads/covers/${req.file.filename}` : null,
    previewText: previewText || '',
    pages:       parseInt(pages) || 0,
    rating: 0, reviews: 0,
    isFeatured: isFeatured === 'true',
    createdAt: new Date().toISOString()
  };
  store.books.push(book);
  res.status(201).json(book);
});

// PUT update (admin)
router.put('/:id', adminOnly, upload.single('cover'), (req, res) => {
  const idx = store.books.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Book not found.' });

  const updates = { ...req.body };
  if (updates.price)     updates.price     = parseFloat(updates.price);
  if (updates.pages)     updates.pages     = parseInt(updates.pages);
  if (updates.isFeatured !== undefined) updates.isFeatured = updates.isFeatured === 'true';
  if (req.file) updates.cover = `/uploads/covers/${req.file.filename}`;

  store.books[idx] = { ...store.books[idx], ...updates };
  res.json(store.books[idx]);
});

// DELETE (admin)
router.delete('/:id', adminOnly, (req, res) => {
  const idx = store.books.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Book not found.' });
  store.books.splice(idx, 1);
  res.json({ message: 'Book deleted.' });
});

module.exports = router;
