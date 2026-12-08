function badRequest(message, errors = []) {
  const error = new Error(message);
  error.statusCode = 400;
  error.errors = errors;
  return error;
}

function validateRegistration(req, _res, next) {
  const { name, email, password } = req.body;
  const errors = [];
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required');
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) errors.push('a valid email is required');
  if (typeof password !== 'string' || password.length < 6) errors.push('password must contain at least 6 characters');
  if (errors.length) return next(badRequest('Invalid registration data.', errors));
  next();
}

function validateLogin(req, _res, next) {
  const { email, password } = req.body;
  const errors = [];
  if (typeof email !== 'string' || !email.trim()) errors.push('email is required');
  if (typeof password !== 'string' || !password) errors.push('password is required');
  if (errors.length) return next(badRequest('Invalid login data.', errors));
  next();
}

function validateProduct(req, _res, next) {
  const { name, description, price, category, imageUrl, stock } = req.body;
  const errors = [];
  if (typeof name !== 'string' || !name.trim()) errors.push('name is required');
  if (price === undefined || price === '' || !Number.isFinite(Number(price)) || Number(price) < 0) errors.push('price must be a number greater than or equal to 0');
  if (description !== undefined && typeof description !== 'string') errors.push('description must be a string');
  if (category !== undefined && typeof category !== 'string') errors.push('category must be a string');
  if (imageUrl !== undefined && (typeof imageUrl !== 'string' || (imageUrl && !/^https?:\/\//.test(imageUrl)))) errors.push('imageUrl must be a valid http(s) URL');
  if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) errors.push('stock must be a non-negative integer');
  if (errors.length) return next(badRequest('Invalid product data.', errors));
  next();
}

module.exports = { validateRegistration, validateLogin, validateProduct };
