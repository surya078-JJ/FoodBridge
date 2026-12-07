const { validationResult } = require('express-validator');
const { sendError } = require('../utils/responseHandler');

/**
 * Collect express-validator errors and return a standardized 400 response if any exist.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return sendError(res, 400, errors[0]?.message || 'Validation failed', errors);
};

module.exports = validateRequest;
