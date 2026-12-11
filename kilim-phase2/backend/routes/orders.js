const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { wrap, isId, text } = require('../utils/http');

const router = express.Router();

const SHIPPING = 75;
const FREE_SHIPPING_OVER = 1500;
const PROMOS = { KILIM10: 0.1 };

function nextOrderNumber() {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(10 + Math.random() * 90);
  return `K-${stamp}${rand}`;
}

function calculateTotals(items, promoCode) {
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const code = text(promoCode).toUpperCase();
  const rate = PROMOS[code] || 0;
  const discount = Math.round(subtotal * rate);
  const shipping = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_OVER ? 0 : SHIPPING;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping, promoCode: rate ? code : '' };
}

function validateAndBuildItems(rawItems, byId) {
  const requestedById = new Map();
  const items = [];

  for (const raw of rawItems) {
    const id = String(raw.productId || raw.product || raw.id);
    const product = byId.get(id);
    if (!product) return { status: 404, error: `Product not found: ${id}` };

    const qty = raw.qty === undefined ? 1 : Number(raw.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      return { status: 400, error: 'Each item needs a whole qty of 1 or more' };
    }

    const combinedQty = (requestedById.get(id) || 0) + qty;
    if (combinedQty > product.stock) {
      return { status: 400, error: `Only ${product.stock} left of ${product.name}` };
    }
    requestedById.set(id, combinedQty);
    items.push({ product: product._id, name: product.name, color: text(raw.color), price: product.price, qty });
  }

  return { items, requestedById };
}

router.get(
  '/orders',
  wrap(async (req, res) => {
    const { status, limit } = req.query;
    const filter = status && status !== 'all' ? { status } : {};
    const limitNum = limit && !Number.isNaN(Number(limit)) ? Number(limit) : 50;
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(limitNum).exec();
    res.json({ count: orders.length, orders });
  })
);

router.post(
  '/orders',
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
    const built = validateAndBuildItems(body.items, byId);
    if (built.error) return res.status(built.status).json({ error: built.error });

    const totals = calculateTotals(built.items, body.promoCode);
    const order = await Order.create({
      orderNumber: nextOrderNumber(),
      customerName: text(body.customerName),
      phone: text(body.phone).replace(/\s/g, ''),
      address: text(body.address),
      city: text(body.city),
      notes: text(body.notes),
      payment: body.payment === 'card' ? 'card' : 'cod',
      items: built.items,
      ...totals,
    });

    await Promise.all(
      Array.from(built.requestedById.entries()).map(([id, totalQty]) =>
        Product.updateOne({ _id: id }, { $inc: { stock: -totalQty } })
      )
    );

    res.status(201).json({ message: 'Order placed', order });
  })
);

module.exports = router;
