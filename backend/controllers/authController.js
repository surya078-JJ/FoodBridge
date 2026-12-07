const { User, PUBLIC_ROLES } = require('../models/User');
const BlacklistedToken = require('../models/BlacklistedToken');
const generateToken = require('../utils/generateToken');
const { AppError, sendSuccess } = require('../utils/responseHandler');

const ROLE_ALIASES = {
  donor: 'donor',
  'food donor': 'donor',
  ngo: 'ngo',
  volunteer: 'volunteer',
  admin: 'admin',
};

const normalizeRole = (rawRole) => {
  if (!rawRole || typeof rawRole !== 'string') return rawRole;
  return ROLE_ALIASES[rawRole.trim().toLowerCase()] || rawRole.trim().toLowerCase();
};

/**
 * POST /api/auth/register
 * Public user registration for donor, ngo, and volunteer roles.
 */
const register = async (req, res, next) => {
  try {
    const {
      name,
      fullName,
      email,
      phone,
      password,
      confirmPassword,
      address,
      role: rawRole,
    } = req.body;

    const resolvedName = (name || fullName || '').trim();
    const role = normalizeRole(rawRole);

    if (role === 'admin') {
      return next(
        new AppError('Public registration is not allowed for admin accounts.', 403)
      );
    }

    if (!PUBLIC_ROLES.includes(role)) {
      return next(
        new AppError('Role must be one of: donor, ngo, volunteer.', 400)
      );
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return next(
        new AppError('Password and confirmPassword do not match.', 400, [
          { field: 'confirmPassword', message: 'Passwords do not match' },
        ])
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(
        new AppError('An account with this email already exists.', 409, [
          { field: 'email', message: 'Email is already registered' },
        ])
      );
    }

    const user = await User.create({
      name: resolvedName,
      email: normalizedEmail,
      phone,
      password,
      address,
      role,
    });

    const token = generateToken(user._id.toString(), user.role);

    return sendSuccess(res, 201, 'User registered successfully', {
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate user and return JWT + profile.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    if (user.accountStatus !== 'active') {
      return next(
        new AppError('Your account is deactivated. Please contact an administrator.', 403)
      );
    }

    const token = generateToken(user._id.toString(), user.role);

    return sendSuccess(res, 200, 'Login successful', {
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Return the currently authenticated user.
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Authenticated user fetched successfully', {
      user: req.user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Revoke the current JWT by storing it in the blacklist until expiry.
 */
const logout = async (req, res, next) => {
  try {
    if (req.token) {
      const expiresAt = req.tokenExp
        ? new Date(req.tokenExp * 1000)
        : new Date(Date.now() + 24 * 60 * 60 * 1000);

      await BlacklistedToken.updateOne(
        { token: req.token },
        { $setOnInsert: { token: req.token, expiresAt } },
        { upsert: true }
      );
    }

    return sendSuccess(res, 200, 'Logged out successfully', {});
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
};
