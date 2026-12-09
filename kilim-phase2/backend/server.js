/* server.js - Kilim store API. Node.js + Express + MongoDB (Mongoose).
   Also serves the Phase 1 frontend, so http://localhost:5000 opens the site
   and the pages talk to /api on the same origin. */
require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Product = require('./models/Product');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kilim';

/* prices/limits live here so the client can never set its own total */
const SHIPPING = 75;
const FREE_SHIPPING_OVER = 1500;
const PROMOS = { KILIM10: 0.1 };

/* ---------------- middleware ---------------- */
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

/* async route wrapper: a rejected promise goes to the error handler instead of hanging */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const isId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/* ---------------- products: the main collection ---------------- */

/* GET /api/products
   filters: ?category=Kitchen  ?search=rug  ?minPrice=200&maxPrice=900
            ?featured=true     ?sort=price-asc|price-desc|rating|name  ?limit=4 */
app.get(
  '/api/products',
  wrap(async (req, res) => {
    const { category, search, minPrice, maxPrice, featured, sort, limit } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    if (search && text(search)) {
      const rx = new RegExp(escapeRegex(text(search)), 'i');
      filter.$or = [{ name: rx }, { category: rx }, { blurb: rx }];
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
    }
    if (featured === 'true') filter.featured = true;

    const sorts = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
      name: { name: 1 },
      featured: { featured: -1, _id: 1 },
    };
    const sortBy = sorts[sort] || { _id: 1 };

    let query = Product.find(filter).sort(sortBy);
    if (limit && !Number.isNaN(Number(limit))) query = query.limit(Number(limit));

    const products = await query.exec();
    res.json({ count: products.length, products });
  })
);

/* GET /api/categories - the shop's filter chips come from the database, not the HTML */
app.get(
  '/api/categories',
  wrap(async (req, res) => {
    const rows = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
    res.json({ categories: rows.map((r) => ({ name: r._id, count: r.count })) });
  })
);

/* GET /api/products/:id - one product */
app.get(
  '/api/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid product id' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  })
);

/* POST /api/products - add */
app.post(
  '/api/products',
  wrap(async (req, res) => {
    const body = req.body || {};
    const missing = ['name', 'category', 'price'].filter((f) => body[f] === undefined || body[f] === '' || body[f] === null);
    if (missing.length) {
      return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}`, errors: missing });
    }
    const product = await Product.create({
      name: body.name,
      category: body.category,
      price: body.price,
      oldPrice: body.oldPrice === '' || body.oldPrice === undefined || body.oldPrice === null ? null : body.oldPrice,
      rating: body.rating,
      reviews: body.reviews,
      stock: body.stock,
      blurb: body.blurb,
      details: toArray(body.details),
      colors: toArray(body.colors),
      image: body.image,
      hue: body.hue,
      shape: body.shape,
      featured: body.featured === true || body.featured === 'true',
    });
    res.status(201).json({ message: 'Product created', product });
  })
);

/* PUT /api/products/:id - edit */
app.put(
  '/api/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid product id' });
    const body = req.body || {};
    const update = {};

    /* Required strings and enum fields keep their value so empty/invalid triggers 400. */
    ['name', 'category', 'shape'].forEach((f) => {
      if (body[f] !== undefined) update[f] = body[f];
    });
    /* Optional strings stay empty strings instead of becoming null. */
    ['blurb', 'image'].forEach((f) => {
      if (body[f] !== undefined) update[f] = body[f] === null ? '' : String(body[f]);
    });
    /* oldPrice is nullable (clearing it in the form removes the sale badge). */
    if (body.oldPrice !== undefined) {
      update.oldPrice = body.oldPrice === '' || body.oldPrice === null ? null : body.oldPrice;
    }
    if (body.price !== undefined) {
      update.price = body.price === '' ? null : body.price;
    }
    ['rating', 'reviews', 'stock'].forEach((f) => {
      if (body[f] !== undefined) update[f] = body[f] === '' || body[f] === null ? 0 : body[f];
    });
    if (body.hue !== undefined) {
      update.hue = body.hue === '' || body.hue === null ? 210 : body.hue;
    }
    if (body.details !== undefined) update.details = toArray(body.details);
    if (body.colors !== undefined) update.colors = toArray(body.colors);
    if (body.featured !== undefined) update.featured = body.featured === true || body.featured === 'true';

    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product updated', product });
  })
);

/* DELETE /api/products/:id - delete */
app.delete(
  '/api/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid product id' });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted', product });
  })
);

/* ---------------- orders: the second collection (visitor creates one) ---------------- */

/* GET /api/orders - every order, newest first */
app.get(
  '/api/orders',
  wrap(async (req, res) => {
    const { status, limit } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    let query = Order.find(filter).sort({ createdAt: -1 });
    query = query.limit(limit && !Number.isNaN(Number(limit)) ? Number(limit) : 50);
    const orders = await query.exec();
    res.json({ count: orders.length, orders });
  })
);

/* POST /api/orders - place an order. Totals are calculated here from the
   database prices, never taken from the request body. */
app.post(
  '/api/orders',
  wrap(async (req, res) => {
    const body = req.body || {};
    const missing = ['customerName', 'phone', 'address', 'city'].filter((f) => !text(body[f]));
    if (!Array.isArray(body.items) || body.items.length === 0) missing.push('items');
    if (missing.length) {
      return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}`, errors: missing });
    }

    const ids = body.items.map((i) => String(i.productId || i.product || i.id || ''));
    if (ids.some((id) => !isId(id))) {
      return res.status(400).json({ error: 'Every order item needs a valid productId' });
    }

    const found = await Product.find({ _id: { $in: ids } });
    const byId = new Map(found.map((p) => [String(p._id), p]));

    /* Combine quantities per productId so duplicate lines (different colours) cannot exceed stock. */
    const requestedById = new Map();
    const items = [];
    for (const raw of body.items) {
      const id = String(raw.productId || raw.product || raw.id);
      const product = byId.get(id);
      if (!product) return res.status(404).json({ error: `Product not found: ${id}` });

      const qty = raw.qty === undefined ? 1 : Number(raw.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ error: 'Each item needs a whole qty of 1 or more' });
      }

      const combinedQty = (requestedById.get(id) || 0) + qty;
      if (combinedQty > product.stock) {
        return res.status(400).json({ error: `Only ${product.stock} left of ${product.name}` });
      }
      requestedById.set(id, combinedQty);

      items.push({ product: product._id, name: product.name, color: text(raw.color), price: product.price, qty });
    }

    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const code = text(body.promoCode).toUpperCase();
    const rate = PROMOS[code] || 0;
    const discount = Math.round(subtotal * rate);
    const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_OVER ? 0 : SHIPPING;

    const order = await Order.create({
      orderNumber: nextOrderNumber(),
      customerName: text(body.customerName),
      phone: text(body.phone).replace(/\s/g, ''),
      address: text(body.address),
      city: text(body.city),
      notes: text(body.notes),
      payment: body.payment === 'card' ? 'card' : 'cod',
      items,
      subtotal,
      discount,
      shipping,
      total: subtotal - discount + shipping,
      promoCode: rate ? code : '',
    });

    /* keep stock honest: an order takes the combined qty per product out of the shop */
    await Promise.all(
      Array.from(requestedById.entries()).map(([id, totalQty]) =>
        Product.updateOne({ _id: id }, { $inc: { stock: -totalQty } })
      )
    );

    res.status(201).json({ message: 'Order placed', order });
  })
);

function nextOrderNumber() {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(10 + Math.random() * 90);
  return `K-${stamp}${rand}`;
}

/* "a, b" / "a\nb" / ['a','b'] -> ['a','b'] so the manage form can send plain text */
function toArray(value) {
  if (Array.isArray(value)) return value.map(text).filter(Boolean);
  if (typeof value === 'string') return value.split(/[\n,]/).map(text).filter(Boolean);
  return [];
}

/* ---------------- health + fallbacks ---------------- */
app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

/* unknown /api route -> 404 (the frontend still gets index.html for normal paths) */
app.use('/api', (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

/* ---------------- error handler ---------------- */
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }
  if (err.code === 11000) {
    return res.status(400).json({ error: 'That value already exists', errors: Object.keys(err.keyValue || {}) });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

/* ---------------- start ---------------- */
async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`MongoDB connected: ${MONGO_URI}`);
  } catch (err) {
    console.error('\nCould not connect to MongoDB:', err.message);
    console.error('Start MongoDB first, or set MONGO_URI in backend/.env (see README).');
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`Kilim API + frontend on http://localhost:${PORT}`);
    console.log(`API routes under http://localhost:${PORT}/api`);
  });
}

if (require.main === module) start();

module.exports = app;
