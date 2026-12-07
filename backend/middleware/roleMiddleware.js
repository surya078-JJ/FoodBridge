const { AppError } = require('../utils/responseHandler');

/**
 * Restrict route access to users whose role is in allowedRoles.
 * Must be placed after authMiddleware.
 */
const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
          403
        )
      );
    }

    next();
  };
};

module.exports = roleMiddleware;
