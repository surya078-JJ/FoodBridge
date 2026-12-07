const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const BlacklistedToken = require('../models/BlacklistedToken');
const { AppError } = require('../utils/responseHandler');

/**
 * Verify JWT bearer token, ensure it is not blacklisted, and attach user to req.user.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Authentication token is missing.', 401));
    }

    const isRevoked = await BlacklistedToken.findOne({ token }).lean();
    if (isRevoked) {
      return next(new AppError('Session has been logged out. Please log in again.', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError('Authenticated user no longer exists.', 401));
    }

    if (user.accountStatus !== 'active') {
      return next(new AppError('Your account is deactivated. Please contact an administrator.', 403));
    }

    req.user = user;
    req.token = token;
    req.tokenExp = decoded.exp;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;
