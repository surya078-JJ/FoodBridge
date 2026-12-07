const { Donation } = require('../models/Donation');
const { Request } = require('../models/Request');
const { VolunteerTask } = require('../models/VolunteerTask');
const { Notification } = require('../models/Notification');
const { sendSuccess } = require('../utils/responseHandler');

/**
 * GET /api/dashboard/donor
 * Aggregated statistics and recent activities for the logged-in Donor.
 */
const getDonorDashboard = async (req, res, next) => {
  try {
    const donorId = req.user._id;
    const donorDonationIds = await Donation.find({ donorId }).distinct('_id');

    const [
      donationStatusAgg,
      pendingRequestsCount,
      unreadNotifications,
      recentDonations,
      recentRequests,
    ] = await Promise.all([
      Donation.aggregate([
        { $match: { donorId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
          },
        },
      ]),
      Request.countDocuments({
        donationId: { $in: donorDonationIds },
        requestStatus: 'Pending',
      }),
      Notification.countDocuments({ userId: donorId, isRead: false }),
      Donation.find({ donorId }).sort({ createdAt: -1 }).limit(5),
      Request.find({ donationId: { $in: donorDonationIds } })
        .populate('donationId', 'foodName quantity unit status')
        .populate('ngoId', 'name email phone')
        .sort({ requestedAt: -1 })
        .limit(5),
    ]);

    const statusStats = donationStatusAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const totalDonations = donationStatusAgg.reduce((sum, item) => sum + item.count, 0);
    const totalQuantityDonated = donationStatusAgg.reduce(
      (sum, item) => sum + item.totalQuantity,
      0
    );

    return sendSuccess(res, 200, 'Donor dashboard fetched successfully', {
      stats: {
        totalDonations,
        availableDonations: statusStats.Available || 0,
        requestedDonations: statusStats.Requested || 0,
        approvedDonations: statusStats.Approved || 0,
        collectedDonations: statusStats.Collected || 0,
        deliveredDonations: statusStats.Delivered || 0,
        cancelledDonations: statusStats.Cancelled || 0,
        totalQuantityDonated,
        pendingRequests: pendingRequestsCount,
        unreadNotifications,
      },
      recentDonations,
      recentRequests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/ngo
 * Aggregated statistics and recent activities for the logged-in NGO.
 */
const getNgoDashboard = async (req, res, next) => {
  try {
    const ngoId = req.user._id;
    const now = new Date();

    const [
      requestStatusAgg,
      availableDonationsCount,
      completedDeliveriesCount,
      unreadNotifications,
      recentRequests,
      activeTasks,
    ] = await Promise.all([
      Request.aggregate([
        { $match: { ngoId } },
        { $group: { _id: '$requestStatus', count: { $sum: 1 } } },
      ]),
      Donation.countDocuments({
        status: { $in: ['Available', 'Requested'] },
        collectionDeadline: { $gt: now },
      }),
      VolunteerTask.countDocuments({ ngoId, taskStatus: 'Delivered' }),
      Notification.countDocuments({ userId: ngoId, isRead: false }),
      Request.find({ ngoId })
        .populate({
          path: 'donationId',
          select: 'foodName category quantity unit status collectionDeadline pickupAddress donorId',
          populate: { path: 'donorId', select: 'name phone' },
        })
        .sort({ requestedAt: -1 })
        .limit(5),
      VolunteerTask.find({
        ngoId,
        taskStatus: { $in: ['Assigned', 'Accepted', 'Collected'] },
      })
        .populate('donationId', 'foodName quantity unit collectionDeadline')
        .populate('volunteerId', 'name phone')
        .sort({ assignedAt: -1 })
        .limit(5),
    ]);

    const statusStats = requestStatusAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const totalRequests = requestStatusAgg.reduce((sum, item) => sum + item.count, 0);

    return sendSuccess(res, 200, 'NGO dashboard fetched successfully', {
      stats: {
        totalRequests,
        pendingRequests: statusStats.Pending || 0,
        approvedRequests: statusStats.Approved || 0,
        rejectedRequests: statusStats.Rejected || 0,
        cancelledRequests: statusStats.Cancelled || 0,
        availableDonations: availableDonationsCount,
        completedDeliveries: completedDeliveriesCount,
        unreadNotifications,
      },
      recentRequests,
      upcomingDeliveries: activeTasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/volunteer
 * Aggregated statistics and recent activities for the logged-in Volunteer.
 */
const getVolunteerDashboard = async (req, res, next) => {
  try {
    const volunteerId = req.user._id;

    const [
      taskStatusAgg,
      unreadNotifications,
      activeTasks,
      recentCompletedTasks,
    ] = await Promise.all([
      VolunteerTask.aggregate([
        { $match: { volunteerId } },
        { $group: { _id: '$taskStatus', count: { $sum: 1 } } },
      ]),
      Notification.countDocuments({ userId: volunteerId, isRead: false }),
      VolunteerTask.find({
        volunteerId,
        taskStatus: { $in: ['Assigned', 'Accepted', 'Collected'] },
      })
        .populate({
          path: 'donationId',
          select: 'foodName quantity unit status collectionDeadline pickupAddress donorId',
          populate: { path: 'donorId', select: 'name phone' },
        })
        .populate('ngoId', 'name phone address')
        .sort({ assignedAt: -1 })
        .limit(5),
      VolunteerTask.find({
        volunteerId,
        taskStatus: 'Delivered',
      })
        .populate('donationId', 'foodName quantity unit')
        .populate('ngoId', 'name address')
        .sort({ deliveredAt: -1 })
        .limit(5),
    ]);

    const statusStats = taskStatusAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const totalTasks = taskStatusAgg.reduce((sum, item) => sum + item.count, 0);

    return sendSuccess(res, 200, 'Volunteer dashboard fetched successfully', {
      stats: {
        totalTasks,
        assignedTasks: statusStats.Assigned || 0,
        acceptedTasks: statusStats.Accepted || 0,
        collectedTasks: statusStats.Collected || 0,
        deliveredTasks: statusStats.Delivered || 0,
        cancelledTasks: statusStats.Cancelled || 0,
        unreadNotifications,
      },
      activeTasks,
      recentCompletedTasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDonorDashboard,
  getNgoDashboard,
  getVolunteerDashboard,
};
