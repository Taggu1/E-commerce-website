const mongoose = require('mongoose');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const isId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const text = (v) => (typeof v === 'string' ? v.trim() : '');

function toArray(value) {
  if (Array.isArray(value)) return value.map(text).filter(Boolean);
  if (typeof value === 'string') return value.split(/[\n,]/).map(text).filter(Boolean);
  return [];
}

module.exports = { wrap, isId, escapeRegex, text, toArray };
