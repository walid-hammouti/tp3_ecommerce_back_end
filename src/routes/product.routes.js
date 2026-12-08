const express = require('express');
const authenticate = require('../middleware/auth');
const { validateProduct } = require('../middleware/validate');
const products = require('../controllers/product.controller');

const router = express.Router();
router.get('/', products.listProducts);
router.get('/:id', products.getProduct);
router.post('/', authenticate, validateProduct, products.createProduct);
router.put('/:id', authenticate, validateProduct, products.updateProduct);
router.delete('/:id', authenticate, products.deleteProduct);
module.exports = router;
