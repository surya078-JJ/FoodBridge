const { sendError } = require('../utils/responseHandler');

/**
 * 404 handler for unmatched routes.
 */
const notFoundHandler = (req, res, next) => {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
};

/**
 * Centralized Express error handling middleware.
 */
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    errors = [{ field: err.path, message }];
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldName = duplicateFields[0] || 'field';
    message = `${fieldName} already exists`;
    errors = duplicateFields.map((field) => ({
      field,
      message: `${field} must be unique`,
    }));
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message,
    }));
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  }

  // Multer upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.message || 'File upload error';
    errors = [{ field: err.field || 'image', message }];
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('Unhandled error:', err);
  }

  return sendError(res, statusCode, message, errors);
};

module.exports = {
  notFoundHandler,
  errorMiddleware,
};
