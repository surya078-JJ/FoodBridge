const { User, USER_ROLES, ACCOUNT_STATUSES } = require('../models/User');
const { AppError, sendSuccess } = require('../utils/responseHandler');

/**
 * GET /api/users/profile
 * Get logged-in user's own profile.
 */
const getProfile = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Profile fetched successfully', {
      user: req.user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/profile
 * Update logged-in user's profile (name, phone, address).
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, fullName, phone, address } = req.body;
    const updates = {};

    const resolvedName = name !== undefined ? name : fullName;
    if (resolvedName !== undefined) updates.name = resolvedName;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return sendSuccess(res, 200, 'Profile updated successfully', {
      user: updatedUser.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users
 * Admin: List all users with optional filtering and pagination.
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, accountStatus, status, search, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (role && USER_ROLES.includes(role)) {
      filter.role = role;
    }

    const effectiveStatus = accountStatus || status;
    if (effectiveStatus && ACCOUNT_STATUSES.includes(effectiveStatus)) {
      filter.accountStatus = effectiveStatus;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Users fetched successfully', {
      users,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users
 * Admin: Create any user account including admin accounts.
 */
const createUserByAdmin = async (req, res, next) => {
  try {
    const { name, email, phone, password, address, role, accountStatus } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password,
      address,
      role,
      accountStatus: accountStatus || 'active',
    });

    return sendSuccess(res, 201, 'User created successfully', {
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id
 * Admin: Fetch a single user by ID.
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    return sendSuccess(res, 200, 'User fetched successfully', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/users/:id/status
 * Admin: Activate or deactivate a user account.
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { accountStatus, status } = req.body;
    const rawStatus = (accountStatus || status || '').trim().toLowerCase();
    const nextStatus =
      rawStatus === 'suspended' ? 'inactive' : rawStatus;

    if (!ACCOUNT_STATUSES.includes(nextStatus)) {
      return next(
        new AppError('Invalid accountStatus. Must be active or inactive.', 400)
      );
    }

    if (req.params.id === req.user._id.toString() && nextStatus === 'inactive') {
      return next(new AppError('Admins cannot deactivate their own account.', 400));
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { accountStatus: nextStatus } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    return sendSuccess(res, 200, `User account ${nextStatus === 'active' ? 'activated' : 'deactivated'} successfully`, {
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/users/:id/role
 * Admin: Promote or change a user's role.
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!USER_ROLES.includes(role)) {
      return next(new AppError('Invalid role specified.', 400));
    }

    if (req.params.id === req.user._id.toString() && role !== 'admin') {
      return next(new AppError('Admins cannot demote their own account.', 400));
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    return sendSuccess(res, 200, 'User role updated successfully', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/users/:id
 * Admin: Delete a user account.
 */
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return next(new AppError('Admins cannot delete their own account.', 400));
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return next(new AppError('User not found.', 404));
    }

    return sendSuccess(res, 200, 'User deleted successfully', {
      deletedUserId: user._id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  createUserByAdmin,
  getUserById,
  updateUserStatus,
  updateUserRole,
  deleteUser,
};
