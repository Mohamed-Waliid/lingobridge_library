const express = require('express');
const { store } = require('../models/store');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const getCart = (userId) => {
  if (!store.carts[userId]) store.carts[userId] = [];
  return store.carts[userId];
};

const enrichCart = (userId) =>
  getCart(userId)
    .map(item => {
      const book = store.books.find(b => b.id === item.bookId);
      return book ? { ...item, book } : null;
    })
    .filter(Boolean);

router.get('/', authenticate, (req, res) => res.json(enrichCart(req.user.id)));

router.post('/', authenticate, (req, res) => {
  const { bookId, quantity = 1 } = req.body;
  if (!bookId) return res.status(400).json({ message: 'bookId is required.' });
  if (!store.books.find(b => b.id === bookId)) return res.status(404).json({ message: 'Book not found.' });

  const cart = getCart(req.user.id);
  const existing = cart.find(i => i.bookId === bookId);
  existing ? (existing.quantity += parseInt(quantity)) : cart.push({ bookId, quantity: parseInt(quantity) });

  res.json({ message: 'Added to cart.', cart: enrichCart(req.user.id) });
});

router.put('/:bookId', authenticate, (req, res) => {
  const { quantity } = req.body;
  const cart = getCart(req.user.id);
  const item = cart.find(i => i.bookId === req.params.bookId);
  if (!item) return res.status(404).json({ message: 'Item not in cart.' });

  if (parseInt(quantity) <= 0) {
    store.carts[req.user.id] = cart.filter(i => i.bookId !== req.params.bookId);
  } else {
    item.quantity = parseInt(quantity);
  }
  res.json({ message: 'Cart updated.', cart: enrichCart(req.user.id) });
});

router.delete('/:bookId', authenticate, (req, res) => {
  store.carts[req.user.id] = getCart(req.user.id).filter(i => i.bookId !== req.params.bookId);
  res.json({ message: 'Item removed.' });
});

router.delete('/', authenticate, (req, res) => {
  store.carts[req.user.id] = [];
  res.json({ message: 'Cart cleared.' });
});

module.exports = router;
