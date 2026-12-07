const { VolunteerTask, TASK_STATUSES } = require('../models/VolunteerTask');
const { Donation } = require('../models/Donation');
const { Request } = require('../models/Request');
const { User } = require('../models/User');
const { createNotification, createBulkNotifications } = require('../utils/notificationHelper');
const { AppError, sendSuccess } = require('../utils/responseHandler');

/**
 * GET /api/tasks/volunteers
 * Authorized users (admin, donor, ngo) can list active volunteers for task assignment.
 */
const getAvailableVolunteers = async (req, res, next) => {
  try {
    const volunteers = await User.find({
      role: 'volunteer',
      accountStatus: 'active',
    })
      .select('name email phone address')
      .sort({ name: 1 });

    return sendSuccess(res, 200, 'Active volunteers fetched successfully', {
      volunteers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tasks
 * Authorized user (admin, owning donor, or approved NGO) assigns a volunteer to an Approved donation.
 */
const assignVolunteerTask = async (req, res, next) => {
  try {
    const { donationId, volunteerId, pickupAddress, deliveryAddress } = req.body;

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }

    if (donation.status !== 'Approved') {
      return next(
        new AppError(
          `A volunteer can only be assigned when donation status is "Approved" (current: "${donation.status}").`,
          400
        )
      );
    }

    if (new Date() >= new Date(donation.collectionDeadline)) {
      return next(new AppError('Cannot assign a volunteer to an expired donation.', 400));
    }

    const approvedRequest = await Request.findOne({
      donationId: donation._id,
      requestStatus: 'Approved',
    }).populate('ngoId', 'name address phone');

    // Authorization: admin, owning donor, or the approved NGO
    const isAdmin = req.user.role === 'admin';
    const isOwningDonor = donation.donorId.toString() === req.user._id.toString();
    const isApprovedNgo =
      approvedRequest &&
      approvedRequest.ngoId &&
      approvedRequest.ngoId._id.toString() === req.user._id.toString();

    if (!isAdmin && !isOwningDonor && !isApprovedNgo) {
      return next(
        new AppError('You are not authorized to assign a volunteer for this donation.', 403)
      );
    }

    let volunteer = null;
    if (volunteerId) {
      volunteer = await User.findById(volunteerId);
    } else {
      volunteer = await User.findOne({ role: 'volunteer', accountStatus: 'active' }).sort({
        createdAt: 1,
      });
    }
    if (!volunteer || volunteer.role !== 'volunteer') {
      return next(new AppError('Specified user is not a valid volunteer.', 400));
    }
    if (volunteer.accountStatus !== 'active') {
      return next(new AppError('Selected volunteer account is inactive.', 400));
    }

    const existingTask = await VolunteerTask.findOne({
      donationId: donation._id,
      taskStatus: { $in: ['Assigned', 'Accepted', 'Collected', 'Delivered'] },
    });

    if (existingTask) {
      return next(
        new AppError('A volunteer task is already assigned for this donation.', 409)
      );
    }

    const finalPickupAddress = (pickupAddress || donation.pickupAddress || '').trim();
    const finalDeliveryAddress = (
      deliveryAddress ||
      approvedRequest?.ngoId?.address ||
      ''
    ).trim();

    if (!finalDeliveryAddress) {
      return next(new AppError('deliveryAddress is required.', 400));
    }

    const task = await VolunteerTask.create({
      donationId: donation._id,
      volunteerId: volunteer._id,
      ngoId: approvedRequest?.ngoId?._id || null,
      pickupAddress: finalPickupAddress,
      deliveryAddress: finalDeliveryAddress,
      taskStatus: 'Assigned',
      assignedAt: new Date(),
    });

    const notifications = [
      {
        userId: volunteer._id,
        title: 'New Delivery Task Assigned',
        message: `You have been assigned to collect "${donation.foodName}" from ${finalPickupAddress}.`,
        type: 'volunteer_assigned',
      },
      {
        userId: donation.donorId,
        title: 'Volunteer Assigned',
        message: `Volunteer ${volunteer.name} has been assigned to pick up "${donation.foodName}".`,
        type: 'volunteer_assigned',
      },
    ];

    if (approvedRequest?.ngoId?._id) {
      notifications.push({
        userId: approvedRequest.ngoId._id,
        title: 'Volunteer Assigned for Your Request',
        message: `Volunteer ${volunteer.name} will pick up and deliver "${donation.foodName}".`,
        type: 'volunteer_assigned',
      });
    }

    await createBulkNotifications(notifications);

    await task.populate([
      { path: 'donationId', select: 'foodName category quantity unit status collectionDeadline pickupAddress' },
      { path: 'volunteerId', select: 'name email phone address' },
      { path: 'ngoId', select: 'name email phone address' },
    ]);

    return sendSuccess(res, 201, 'Volunteer task assigned successfully', { task });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tasks (and /api/volunteer/tasks)
 * Role-scoped task list: volunteer sees own tasks, donor sees tasks for own donations,
 * ngo sees tasks for own approved requests, admin sees all tasks.
 */
const getTasksByRole = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (req.user.role === 'volunteer') {
      filter.volunteerId = req.user._id;
    } else if (req.user.role === 'ngo') {
      filter.ngoId = req.user._id;
    } else if (req.user.role === 'donor') {
      const donorDonationIds = await Donation.find({ donorId: req.user._id }).distinct('_id');
      filter.donationId = { $in: donorDonationIds };
    }

    if (status && TASK_STATUSES.includes(status)) {
      filter.taskStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [tasks, total] = await Promise.all([
      VolunteerTask.find(filter)
        .populate({
          path: 'donationId',
          populate: { path: 'donorId', select: 'name phone address' },
        })
        .populate('volunteerId', 'name email phone address')
        .populate('ngoId', 'name phone address')
        .sort({ assignedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      VolunteerTask.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Volunteer tasks fetched successfully', {
      tasks,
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
 * GET /api/tasks/my-tasks
 * Volunteer views tasks assigned to them.
 */
const getMyTasks = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { volunteerId: req.user._id };

    if (status && TASK_STATUSES.includes(status)) {
      filter.taskStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [tasks, total] = await Promise.all([
      VolunteerTask.find(filter)
        .populate({
          path: 'donationId',
          populate: { path: 'donorId', select: 'name phone address' },
        })
        .populate('ngoId', 'name phone address')
        .sort({ assignedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      VolunteerTask.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Volunteer tasks fetched successfully', {
      tasks,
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
 * GET /api/tasks/:id
 * Fetch a single volunteer task (assigned volunteer, owning donor, approved NGO, or admin).
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await VolunteerTask.findById(req.params.id)
      .populate({
        path: 'donationId',
        populate: { path: 'donorId', select: 'name email phone address' },
      })
      .populate('volunteerId', 'name email phone address')
      .populate('ngoId', 'name email phone address');

    if (!task) {
      return next(new AppError('Volunteer task not found.', 404));
    }

    const isVolunteer = task.volunteerId?._id.toString() === req.user._id.toString();
    const isDonor = task.donationId?.donorId?._id?.toString() === req.user._id.toString();
    const isNgo = task.ngoId?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isVolunteer && !isDonor && !isNgo && !isAdmin) {
      return next(new AppError('You are not authorized to view this task.', 403));
    }

    return sendSuccess(res, 200, 'Volunteer task fetched successfully', { task });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tasks/:id/accept
 * Assigned volunteer accepts the task.
 */
const acceptTask = async (req, res, next) => {
  try {
    const task = await VolunteerTask.findById(req.params.id);
    if (!task) {
      return next(new AppError('Volunteer task not found.', 404));
    }

    if (task.volunteerId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the assigned volunteer can accept this task.', 403));
    }

    if (task.taskStatus !== 'Assigned') {
      return next(
        new AppError(`Task cannot be accepted from status "${task.taskStatus}".`, 400)
      );
    }

    const donation = await Donation.findById(task.donationId);
    if (!donation || new Date() > new Date(donation.collectionDeadline)) {
      return next(
        new AppError('Cannot accept task because the donation collection deadline has passed.', 400)
      );
    }

    task.taskStatus = 'Accepted';
    await task.save();

    return sendSuccess(res, 200, 'Volunteer task accepted successfully', { task });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tasks/:id/collect
 * Assigned volunteer marks food as collected (must be before collectionDeadline).
 */
const collectTask = async (req, res, next) => {
  try {
    const task = await VolunteerTask.findById(req.params.id);
    if (!task) {
      return next(new AppError('Volunteer task not found.', 404));
    }

    if (task.volunteerId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the assigned volunteer can update collection status.', 403));
    }

    if (task.taskStatus !== 'Accepted') {
      return next(
        new AppError(
          `Task must be in "Accepted" status before collection (current: "${task.taskStatus}").`,
          400
        )
      );
    }

    const donation = await Donation.findById(task.donationId);
    if (!donation) {
      return next(new AppError('Associated donation not found.', 404));
    }

    if (new Date() > new Date(donation.collectionDeadline)) {
      return next(
        new AppError(
          'Collection deadline has passed. Food cannot be collected after the deadline.',
          400
        )
      );
    }

    const now = new Date();
    task.taskStatus = 'Collected';
    task.collectedAt = now;
    await task.save();

    donation.status = 'Collected';
    await donation.save();

    const notifications = [
      {
        userId: donation.donorId,
        title: 'Food Collected',
        message: `Volunteer ${req.user.name} has collected "${donation.foodName}".`,
        type: 'food_collected',
      },
    ];
    if (task.ngoId) {
      notifications.push({
        userId: task.ngoId,
        title: 'Food Collected & On The Way',
        message: `Volunteer ${req.user.name} has collected "${donation.foodName}" for delivery.`,
        type: 'food_collected',
      });
    }
    await createBulkNotifications(notifications);

    return sendSuccess(res, 200, 'Food collection confirmed successfully', {
      task,
      donation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/tasks/:id/deliver
 * Assigned volunteer confirms food delivery to NGO.
 */
const deliverTask = async (req, res, next) => {
  try {
    const task = await VolunteerTask.findById(req.params.id);
    if (!task) {
      return next(new AppError('Volunteer task not found.', 404));
    }

    if (task.volunteerId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the assigned volunteer can confirm delivery.', 403));
    }

    if (task.taskStatus !== 'Collected') {
      return next(
        new AppError(
          `Task must be in "Collected" status before delivery (current: "${task.taskStatus}").`,
          400
        )
      );
    }

    const donation = await Donation.findById(task.donationId);
    if (!donation) {
      return next(new AppError('Associated donation not found.', 404));
    }

    const now = new Date();
    task.taskStatus = 'Delivered';
    task.deliveredAt = now;
    await task.save();

    donation.status = 'Delivered';
    await donation.save();

    const notifications = [
      {
        userId: donation.donorId,
        title: 'Food Successfully Delivered',
        message: `Your donation "${donation.foodName}" has been delivered to the NGO.`,
        type: 'food_delivered',
      },
    ];
    if (task.ngoId) {
      notifications.push({
        userId: task.ngoId,
        title: 'Food Successfully Delivered',
        message: `Donation "${donation.foodName}" has been delivered by ${req.user.name}.`,
        type: 'food_delivered',
      });
    }
    await createBulkNotifications(notifications);

    return sendSuccess(res, 200, 'Food delivery confirmed successfully', {
      task,
      donation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableVolunteers,
  assignVolunteerTask,
  getTasksByRole,
  getMyTasks,
  getTaskById,
  acceptTask,
  collectTask,
  deliverTask,
};
