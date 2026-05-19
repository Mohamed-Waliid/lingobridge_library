const express = require('express');
const { store, uuidv4 } = require('../models/store');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET my orders (authenticated user)
router.get('/my', authenticate, (req, res) => {
  const myOrders = store.orders
    .filter(o => o.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(myOrders);
});

// GET all orders (admin)
router.get('/', adminOnly, (req, res) => {
  res.json(store.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// GET single order (admin)
router.get('/:id', adminOnly, (req, res) => {
  const order = store.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
});

module.exports = router;
