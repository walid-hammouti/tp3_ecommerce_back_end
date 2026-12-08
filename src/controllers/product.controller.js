const mongoose = require('mongoose');
const Product = require('../models/Product');

function invalidId(res) {
  return res.status(400).json({ success: false, message: 'Invalid product ID.', errors: [] });
}
function isValidId(id) { return mongoose.Types.ObjectId.isValid(id); }

async function listProducts(_req, res, next) {
  try { return res.json({ success: true, data: { products: await Product.find().sort({ createdAt: -1 }) } }); } catch (error) { return next(error); }
}
async function getProduct(req, res, next) {
  if (!isValidId(req.params.id)) return invalidId(res);
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    return res.json({ success: true, data: { product } });
  } catch (error) { return next(error); }
}
async function createProduct(req, res, next) {
  try { const product = await Product.create(req.body); return res.status(201).json({ success: true, message: 'Product created successfully.', data: { product } }); } catch (error) { return next(error); }
}
async function updateProduct(req, res, next) {
  if (!isValidId(req.params.id)) return invalidId(res);
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    return res.json({ success: true, message: 'Product updated successfully.', data: { product } });
  } catch (error) { return next(error); }
}
async function deleteProduct(req, res, next) {
  if (!isValidId(req.params.id)) return invalidId(res);
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    return res.json({ success: true, message: 'Product deleted successfully.', data: { product } });
  } catch (error) { return next(error); }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
