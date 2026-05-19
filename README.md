# 📚 LingoBridge Library

A full-stack ebook store for language learning books, built with **React.js** + **Express.js** + **Paymob** payment integration.

---

## 🗂 Project Structure

```
lingobridge/
├── backend/               ← Express.js API
│   ├── server.js
│   ├── .env               ← ⚠️ Add your Paymob keys here
│   ├── models/store.js    ← In-memory DB + seeded books
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js        ← Register / Login / Me
│       ├── books.js       ← CRUD (admin) + search/filter
│       ├── cart.js        ← Cart management
│       ├── orders.js      ← Order history
│       └── payment.js     ← Paymob 3-step flow + HMAC callback
│
└── frontend/              ← React.js SPA
    └── src/
        ├── pages/
        │   ├── Home.js         Hero, featured books, language tiles
        │   ├── Books.js        Catalogue with search + filters
        │   ├── BookDetail.js   Detail view + chapter preview
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Cart.js
        │   ├── Checkout.js     ← Billing form + Paymob iframe
        │   ├── OrderSuccess.js
        │   ├── OrderFailed.js
        │   ├── MyOrders.js
        │   └── Admin.js        ← Book CRUD + order dashboard
        ├── components/
        │   ├── Navbar.js
        │   ├── Footer.js
        │   └── BookCard.js
        └── context/
            ├── AuthContext.js
            └── CartContext.js
```

---

## 🚀 Quick Start

### 1. Backend

```bash
cd lingobridge/backend
npm install
# Edit .env and add your Paymob credentials (see below)
npm start
# → Runs on http://localhost:5000
```

### 2. Frontend

```bash
cd lingobridge/frontend
npm install
npm start
# → Runs on http://localhost:3000
```

---

## 🔐 Paymob Setup

1. Create an account at [https://accept.paymob.com](https://accept.paymob.com)
2. Go to **Settings → Account Info** → copy your **API Key**
3. Go to **Developers → Payment Integrations** → create a **Card Payment** integration → copy the **Integration ID** and **iFrame ID**
4. Copy your **HMAC Secret** from the same page
5. Paste all four values into `backend/.env`

```env
PAYMOB_API_KEY=your_api_key
PAYMOB_INTEGRATION_ID=your_integration_id
PAYMOB_IFRAME_ID=your_iframe_id
PAYMOB_HMAC_SECRET=your_hmac_secret
```

### Paymob Callback URL (set in your Paymob dashboard)
```
http://your-domain.com/api/payment/callback
```

### Paymob Redirect URL (set in your Paymob dashboard)
```
http://your-domain.com/api/payment/response
```

> **Currency Note:** Paymob processes in **EGP**. The backend converts USD prices at an approximate 15.7× rate. Replace this with a live exchange rate API for production.

---

## 👤 Default Admin Credentials

```
Email:    admin@lingobridge.com
Password: admin123
```

---

## ✅ Feature Checklist

| Feature | Status |
|---|---|
| User registration & login (JWT) | ✅ |
| Admin-only book publishing | ✅ |
| Search by title / author / description | ✅ |
| Filter by language, genre, price range | ✅ |
| Sort by price, rating, newest | ✅ |
| Book preview (sample chapter) | ✅ |
| Shopping cart (add / remove / update qty) | ✅ |
| Paymob 3-step payment flow | ✅ |
| Paymob HMAC callback verification | ✅ |
| Order success / failure pages | ✅ |
| My Orders (purchase history) | ✅ |
| Admin dashboard (books + orders) | ✅ |
| Cover image upload (Multer) | ✅ |
| 6 seeded language books | ✅ |
| Responsive design | ✅ |

---

## 🎨 Design

Classic & elegant dark wood aesthetic:
- **Colors:** Mahogany `#3B1A0E`, Gold `#D4A853`, Parchment `#F7EDD8`
- **Fonts:** Cormorant Garamond (headings) + Lato (body)
- Language-coded book covers per language
