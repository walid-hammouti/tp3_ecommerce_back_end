require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('../config/db');
const { validateEnv } = require('../config/env');
const Product = require('../models/Product');

const products = [
  { name: 'Wireless Noise-Cancelling Headphones', description: 'Comfortable over-ear headphones with active noise cancellation.', price: 129.99, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', stock: 24 },
  { name: 'Mechanical Keyboard', description: 'Compact hot-swappable keyboard with tactile switches.', price: 89.5, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', stock: 18 },
  { name: 'Everyday Canvas Backpack', description: 'Water-resistant backpack with padded laptop sleeve.', price: 54.99, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', stock: 31 },
  { name: 'Stainless Steel Water Bottle', description: 'Insulated 750 ml bottle that keeps drinks cold all day.', price: 22, category: 'Home', imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', stock: 45 },
  { name: 'Minimal Desk Lamp', description: 'Adjustable LED desk lamp with warm and cool light modes.', price: 39.99, category: 'Home', imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', stock: 12 },
  { name: 'Running Shoes', description: 'Lightweight daily trainers with breathable mesh upper.', price: 74.99, category: 'Sports', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', stock: 20 },
  { name: 'Ceramic Coffee Mug', description: 'Hand-finished stoneware mug for tea or coffee.', price: 16.5, category: 'Kitchen', imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80', stock: 60 },
  { name: 'The Art of Clean Code', description: 'A practical programming book for improving code quality.', price: 28.99, category: 'Books', imageUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80', stock: 16 },
  { name: 'Indoor Plant Set', description: 'Three low-maintenance indoor plants in ceramic pots.', price: 42, category: 'Garden', imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80', stock: 9 }
];

async function seed() {
  try {
    validateEnv();
    await connectDatabase(process.env.MONGODB_URI);
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products.`);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
