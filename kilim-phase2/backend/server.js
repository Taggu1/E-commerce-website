/* server.js - Kilim store API. Node.js + Express + MongoDB (Mongoose). */
require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kilim';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api', productsRouter);
app.use('/api', ordersRouter);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.use('/api', notFoundHandler);
app.use(errorHandler);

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
