import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.message === 'Only JPEG, PNG, WEBP, or GIF images are allowed') {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier' });
  }
  if (err.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors || {})[0]?.message;
    return res.status(400).json({ message: firstMsg || 'Validation failed' });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({ message: `Duplicate ${field} already exists` });
  }

  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 && env.isProduction
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (status >= 500 && !env.isTest) {
    console.error('[ServerError]', err);
  }

  res.status(status).json({ message });
}
