const notFound = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err && err.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0];
    return res.status(400).json({
      message: firstError ? firstError.message : 'Validation failed.',
    });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({
      message: 'A record with that value already exists.',
    });
  }

  console.error('Unhandled server error:', err);
  const statusCode = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  return res.status(statusCode).json({
    message:
      statusCode >= 500
        ? 'An unexpected server error occurred.'
        : err.message || 'Request failed.',
  });
};

module.exports = { notFound, errorHandler };
