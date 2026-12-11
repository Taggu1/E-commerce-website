const express = require('express');
const Product = require('../models/Product');
const { wrap, isId, escapeRegex, text, toArray } = require('../utils/http');

const router = express.Router();

const SORTS = {
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1 },
  name: { name: 1 },
  featured: { featured: -1, _id: 1 },
};

function buildFilter({ category, search, minPrice, maxPrice, featured }) {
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
  return filter;
}

function buildProductUpdate(body) {
  const update = {};
  ['name', 'category', 'shape'].forEach((f) => {
    if (body[f] !== undefined) update[f] = body[f];
  });
  ['blurb', 'image'].forEach((f) => {
    if (body[f] !== undefined) update[f] = body[f] === null ? '' : String(body[f]);
  });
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
  return update;
}

router.get(
  '/products',
  wrap(async (req, res) => {
    const filter = buildFilter(req.query);
    const sortBy = SORTS[req.query.sort] || { _id: 1 };
    let query = Product.find(filter).sort(sortBy);
    if (req.query.limit && !Number.isNaN(Number(req.query.limit))) {
      query = query.limit(Number(req.query.limit));
    }
    const products = await query.exec();
    res.json({ count: products.length, products });
  })
);

router.get(
  '/categories',
  wrap(async (req, res) => {
    const rows = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
    res.json({ categories: rows.map((r) => ({ name: r._id, count: r.count })) });
  })
);

router.get(
  '/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid product id' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  })
);

router.post(
  '/products',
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

router.put(
  '/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid product id' });
    const product = await Product.findByIdAndUpdate(req.params.id, buildProductUpdate(req.body || {}), {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product updated', product });
  })
);

router.delete(
  '/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid product id' });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted', product });
  })
);

module.exports = router;
