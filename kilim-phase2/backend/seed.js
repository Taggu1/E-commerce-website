/* seed.js - fills the main collection (products) with 12 realistic documents.
   Run with: npm run seed        (wipes the products collection first) */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const products = require('./data');

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kilim';

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to ${MONGO_URI}`);

    const removed = await Product.deleteMany({});
    console.log(`Removed ${removed.deletedCount} old product(s).`);

    const created = await Product.insertMany(products);
    console.log(`Seeded ${created.length} products into the "products" collection.`);

    await mongoose.disconnect();
    console.log('Done. Now run: npm run dev');
    process.exit(0);
  } catch (err) {
    console.error('\nSeeding failed:', err.message);
    if (err.name === 'MongooseServerSelectionError') {
      console.error('Is MongoDB running? Start it first (see README, step 2).');
    }
    process.exit(1);
  }
})();
