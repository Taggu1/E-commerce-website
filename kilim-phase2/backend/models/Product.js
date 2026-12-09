/* Product.js - the MAIN collection: everything the shop displays. */
const mongoose = require('mongoose');

const SHAPES = ['stripes', 'bowl', 'board', 'lamp', 'candle', 'vase', 'grid', 'basket'];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      maxlength: [120, 'name is too long (120 characters max)'],
    },
    category: {
      type: String,
      required: [true, 'category is required'],
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'price is required'],
      min: [0, 'price cannot be negative'],
    },
    oldPrice: { type: Number, default: null, min: [0, 'oldPrice cannot be negative'] },
    rating: { type: Number, default: 0, min: [0, 'rating must be 0-5'], max: [5, 'rating must be 0-5'] },
    reviews: { type: Number, default: 0, min: [0, 'reviews cannot be negative'] },
    stock: { type: Number, default: 0, min: [0, 'stock cannot be negative'] },
    blurb: { type: String, default: '', trim: true, maxlength: [400, 'blurb is too long'] },
    details: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    image: { type: String, default: '', trim: true },
    hue: {
      type: Number,
      default: 210,
      min: [0, 'hue must be 0-360'],
      max: [360, 'hue must be 0-360'],
    },
    shape: {
      type: String,
      enum: { values: SHAPES, message: `shape must be one of: ${SHAPES.join(', ')}` },
      default: 'bowl',
    },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
