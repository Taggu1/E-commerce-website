/* Order.js - the SECOND collection: a visitor creates one at checkout. */
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    color: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customerName: { type: String, required: [true, 'customerName is required'], trim: true },
    phone: {
      type: String,
      required: [true, 'phone is required'],
      trim: true,
      match: [/^01[0125]\d{8}$/, 'phone must be an 11-digit Egyptian mobile number, like 01012345678'],
    },
    address: { type: String, required: [true, 'address is required'], trim: true },
    city: { type: String, required: [true, 'city is required'], trim: true },
    notes: { type: String, default: '', trim: true },
    payment: { type: String, enum: ['cod', 'card'], default: 'cod' },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: { validator: (v) => Array.isArray(v) && v.length > 0, message: 'items cannot be empty' },
    },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    promoCode: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'new',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
