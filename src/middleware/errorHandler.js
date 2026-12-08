function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || error.status || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  const message = statusCode === 500 ? 'Internal server error.' : error.message;
  if (statusCode === 500) console.error(error);
  res.status(statusCode).json({ success: false, message, errors: error.errors || [] });
}

module.exports = errorHandler;
