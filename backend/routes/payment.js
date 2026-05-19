const express  = require('express');
const axios    = require('axios');
const crypto   = require('crypto');
const { store, uuidv4 } = require('../models/store');
const { authenticate }  = require('../middleware/auth');

const router = express.Router();

const {
  PAYMOB_API_KEY,
  PAYMOB_INTEGRATION_ID,
  PAYMOB_HMAC_SECRET,
  PAYMOB_IFRAME_ID,
  CLIENT_URL = 'http://localhost:3000'
} = process.env;

const PAYMOB_BASE = 'https://accept.paymob.com/api';

// ── Helper: build cart items array ─────────────────────────
const buildItems = (cart) =>
  cart.map(item => ({
    name:        item.book.title,
    amount_cents: Math.round(item.book.price * 100),
    description:  item.book.author,
    quantity:     item.quantity
  }));

/**
 * POST /api/payment/initiate
 * Step 1-2-3 Paymob flow → returns iframeUrl
 */
router.post('/initiate', authenticate, async (req, res) => {
  const userId = req.user.id;
  const cart   = (store.carts[userId] || []).map(item => ({
    ...item,
    book: store.books.find(b => b.id === item.bookId)
  })).filter(i => i.book);

  if (cart.length === 0)
    return res.status(400).json({ message: 'Cart is empty.' });

  const amountCents = Math.round(
    cart.reduce((s, i) => s + i.book.price * i.quantity, 0) * 100
  );

  // Create a pending order in our store
  const orderId = uuidv4();
  const pendingOrder = {
    id:        orderId,
    userId,
    userName:  req.user.name,
    userEmail: req.user.email,
    items: cart.map(i => ({
      bookId:   i.book.id,
      title:    i.book.title,
      author:   i.book.author,
      price:    i.book.price,
      quantity: i.quantity
    })),
    total:     amountCents / 100,
    status:    'pending_payment',
    paymobOrderId: null,
    createdAt: new Date().toISOString()
  };
  store.orders.push(pendingOrder);

  try {
    // ── Step 1: Auth token ───────────────────────────────────
    const { data: authData } = await axios.post(`${PAYMOB_BASE}/auth/tokens`, {
      api_key: PAYMOB_API_KEY
    });
    const authToken = authData.token;

    // ── Step 2: Register order ───────────────────────────────
    const { data: orderData } = await axios.post(`${PAYMOB_BASE}/ecommerce/orders`, {
      auth_token:   authToken,
      delivery_needed: false,
      amount_cents: amountCents,
      currency:     'EGP',
      merchant_order_id: orderId,
      items:        buildItems(cart)
    });

    // Save Paymob's order id
    const idx = store.orders.findIndex(o => o.id === orderId);
    if (idx !== -1) store.orders[idx].paymobOrderId = orderData.id;

    // ── Step 3: Payment key ──────────────────────────────────
    const user = store.users.find(u => u.id === userId);
    const { data: keyData } = await axios.post(`${PAYMOB_BASE}/acceptance/payment_keys`, {
      auth_token:     authToken,
      amount_cents:   amountCents,
      expiration:     3600,
      order_id:       orderData.id,
      currency:       'EGP',
      integration_id: parseInt(PAYMOB_INTEGRATION_ID),
      billing_data: {
        first_name:   user.name.split(' ')[0] || 'Guest',
        last_name:    user.name.split(' ')[1] || 'User',
        email:        user.email,
        phone_number: req.body.phone || '+20000000000',
        apartment:    'NA', floor: 'NA', street: 'NA',
        building: 'NA', city: 'Cairo', country: 'EG',
        state: 'NA', postal_code: 'NA'
      }
    });

    const iframeUrl = `https://accept.paymob.com/api/acceptance/iframes/${PAYMOB_IFRAME_ID}?payment_token=${keyData.token}`;

    res.json({ iframeUrl, orderId });
  } catch (err) {
    console.error('Paymob error:', err.response?.data || err.message);
    // Mark pending order as failed
    const idx = store.orders.findIndex(o => o.id === orderId);
    if (idx !== -1) store.orders[idx].status = 'payment_failed';
    res.status(500).json({ message: 'Payment initiation failed. Check Paymob credentials.' });
  }
});

/**
 * POST /api/payment/callback
 * Paymob server-to-server callback (HMAC verified)
 */
router.post('/callback', express.json(), (req, res) => {
  const body = req.body;

  // ── HMAC verification ────────────────────────────────────
  const hmacSecret = PAYMOB_HMAC_SECRET;
  const data = body.obj;
  if (data && hmacSecret) {
    const concatenated = [
      data.amount_cents, data.created_at, data.currency,
      data.error_occured, data.has_parent_transaction,
      data.id, data.integration_id, data.is_3d_secure,
      data.is_auth, data.is_capture, data.is_refunded,
      data.is_standalone_payment, data.is_voided,
      data.order?.id, data.owner, data.pending,
      data.source_data?.pan, data.source_data?.sub_type,
      data.source_data?.type, data.success
    ].join('');

    const expectedHmac = crypto
      .createHmac('sha512', hmacSecret)
      .update(concatenated)
      .digest('hex');

    if (body.hmac !== expectedHmac) {
      console.warn('HMAC mismatch — ignoring callback');
      return res.status(400).send('HMAC mismatch');
    }
  }

  const { success, order } = data || {};
  const paymobOrderId = order?.merchant_order_id;

  if (paymobOrderId) {
    const idx = store.orders.findIndex(o => o.id === paymobOrderId);
    if (idx !== -1) {
      store.orders[idx].status = success ? 'confirmed' : 'payment_failed';
      if (success) {
        // Clear cart
        const uid = store.orders[idx].userId;
        store.carts[uid] = [];
      }
    }
  }

  res.send('OK');
});

/**
 * GET /api/payment/response
 * Paymob client redirect (user lands here after payment iframe)
 */
router.get('/response', (req, res) => {
  const { success, merchant_order_id } = req.query;
  const orderId = merchant_order_id;

  if (success === 'true') {
    const idx = store.orders.findIndex(o => o.id === orderId);
    if (idx !== -1 && store.orders[idx].status === 'pending_payment') {
      store.orders[idx].status = 'confirmed';
      const uid = store.orders[idx].userId;
      store.carts[uid] = [];
    }
    return res.redirect(`${CLIENT_URL}/order-success?orderId=${orderId}`);
  }
  res.redirect(`${CLIENT_URL}/checkout?payment_failed=true`);
});

/**
 * GET /api/payment/order/:id
 * Fetch order status (authenticated)
 */
router.get('/order/:id', authenticate, (req, res) => {
  const order = store.orders.find(o => o.id === req.params.id && o.userId === req.user.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
});

module.exports = router;
