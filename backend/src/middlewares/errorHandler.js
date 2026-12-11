import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error.statusCode || 500;
  logger.error(error);
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 && env.nodeEnv === 'production'
      ? 'Internal server error'
      : error.message,
    ...(error.details ? { details: error.details } : {})
  });
}
