const { User, USER_ROLES, ACCOUNT_STATUSES } = require('../models/User');
const { Donation, DONATION_STATUSES, FOOD_CATEGORIES } = require('../models/Donation');
const { Request, REQUEST_STATUSES } = require('../models/Request');
const { VolunteerTask } = require('../models/VolunteerTask');
const { AppError, sendSuccess } = require('../utils/responseHandler');

/**
 * GET /api/admin/dashboard
 * Platform-wide KPIs and recent activity for the admin dashboard.
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const now = new Date();

    const [
      userCountsByRole,
      totalDonations,
      availableDonations,
      pendingRequests,
      completedDeliveries,
      recentDonations,
      recentRequests,
      recentDeliveries,
    ] = await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
          },
        },
      ]),
      Donation.countDocuments(),
      Donation.countDocuments({
        status: 'Available',
        collectionDeadline: { $gt: now },
      }),
      Request.countDocuments({ requestStatus: 'Pending' }),
      VolunteerTask.countDocuments({ taskStatus: 'Delivered' }),
      Donation.find()
        .populate('donorId', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
      Request.find()
        .populate('donationId', 'foodName status')
        .populate('ngoId', 'name email')
        .sort({ requestedAt: -1 })
        .limit(5),
      VolunteerTask.find({ taskStatus: 'Delivered' })
        .populate('donationId', 'foodName quantity unit')
        .populate('volunteerId', 'name email')
        .populate('ngoId', 'name email')
        .sort({ deliveredAt: -1 })
        .limit(5),
    ]);

    const roleMap = userCountsByRole.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const totalDonors = roleMap.donor || 0;
    const totalNGOs = roleMap.ngo || 0;
    const totalVolunteers = roleMap.volunteer || 0;
    const totalAdmins = roleMap.admin || 0;
    const totalUsers = totalDonors + totalNGOs + totalVolunteers + totalAdmins;

    return sendSuccess(res, 200, 'Admin dashboard metrics fetched successfully', {
      totalUsers,
      totalDonors,
      totalNGOs,
      totalVolunteers,
      totalDonations,
      availableDonations,
      pendingRequests,
      completedDeliveries,
      recentActivities: {
        recentDonations,
        recentRequests,
        recentDeliveries,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users
 * Admin views all registered users with role, status, search, and pagination.
 */
const getAdminUsers = async (req, res, next) => {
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

    return sendSuccess(res, 200, 'Admin users fetched successfully', {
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
 * GET /api/admin/donations
 * Admin views all donations across all statuses and deadlines.
 */
const getAdminDonations = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (status && DONATION_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (category && FOOD_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ foodName: regex }, { pickupAddress: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .populate('donorId', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Donation.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Admin donations fetched successfully', {
      donations,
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
 * DELETE /api/admin/donations/:id
 * Admin removes an inappropriate donation post.
 */
const removeDonationByAdmin = async (req, res, next) => {
  try {
    const donation = await Donation.findByIdAndDelete(req.params.id);
    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }

    await Request.updateMany(
      { donationId: donation._id, requestStatus: 'Pending' },
      { $set: { requestStatus: 'Cancelled', reviewedAt: new Date() } }
    );

    return sendSuccess(res, 200, 'Donation removed by administrator', {
      deletedDonationId: donation._id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/requests
 * Admin monitors all NGO requests.
 */
const getAdminRequests = async (req, res, next) => {
  try {
    const { status, requestStatus, page = 1, limit = 10 } = req.query;
    const filter = {};
    const effectiveStatus = requestStatus || status;

    if (effectiveStatus && REQUEST_STATUSES.includes(effectiveStatus)) {
      filter.requestStatus = effectiveStatus;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [requests, total] = await Promise.all([
      Request.find(filter)
        .populate({
          path: 'donationId',
          select: 'foodName category quantity unit status donorId',
          populate: { path: 'donorId', select: 'name email' },
        })
        .populate('ngoId', 'name email phone')
        .sort({ requestedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Request.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Admin requests fetched successfully', {
      requests,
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
 * GET /api/admin/reports
 * Platform statistics, category breakdowns, and completed deliveries report.
 */
const getAdminReports = async (req, res, next) => {
  try {
    const [
      donationsByStatus,
      donationsByCategory,
      requestsByStatus,
      tasksByStatus,
      deliveredTotals,
      completedDeliveries,
    ] = await Promise.all([
      Donation.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, totalQuantity: { $sum: '$quantity' } } },
      ]),
      Donation.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, totalQuantity: { $sum: '$quantity' } } },
      ]),
      Request.aggregate([{ $group: { _id: '$requestStatus', count: { $sum: 1 } } }]),
      VolunteerTask.aggregate([{ $group: { _id: '$taskStatus', count: { $sum: 1 } } }]),
      Donation.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: { _id: null, totalDeliveredDonations: { $sum: 1 }, totalQuantityDelivered: { $sum: '$quantity' } } },
      ]),
      VolunteerTask.find({ taskStatus: 'Delivered' })
        .populate({
          path: 'donationId',
          select: 'foodName category quantity unit donorId',
          populate: { path: 'donorId', select: 'name email' },
        })
        .populate('volunteerId', 'name email phone')
        .populate('ngoId', 'name email phone')
        .sort({ deliveredAt: -1 })
        .limit(25),
    ]);

    return sendSuccess(res, 200, 'Admin reports generated successfully', {
      donationsByStatus,
      donationsByCategory,
      requestsByStatus,
      tasksByStatus,
      deliverySummary: deliveredTotals[0] || {
        totalDeliveredDonations: 0,
        totalQuantityDelivered: 0,
      },
      completedDeliveries,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getAdminUsers,
  getAdminDonations,
  removeDonationByAdmin,
  getAdminRequests,
  getAdminReports,
};
