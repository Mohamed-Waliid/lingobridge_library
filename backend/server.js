require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const authRoutes    = require('./routes/auth');
const bookRoutes    = require('./routes/books');
const cartRoutes    = require('./routes/cart');
const orderRoutes   = require('./routes/orders');
const paymentRoutes = require('./routes/payment');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));

// Raw body for Paymob callback (must come before express.json)
app.use('/api/payment/callback', express.raw({ type: '*/*' }));
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',    authRoutes);
app.use('/api/books',   bookRoutes);
app.use('/api/cart',    cartRoutes);
app.use('/api/orders',  orderRoutes);
app.use('/api/payment', paymentRoutes);

app.get('/api/health', (_, res) => res.json({ status: '📚 LingoBridge API running' }));

app.listen(PORT, () =>
  console.log(`\n📚  LingoBridge Library — API running on http://localhost:${PORT}\n`)
);
