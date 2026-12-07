const { Donation, FOOD_CATEGORIES, DONATION_STATUSES } = require('../models/Donation');
const { Request } = require('../models/Request');
const { resolveUploadedImageUrl } = require('../middleware/uploadMiddleware');
const { createBulkNotifications } = require('../utils/notificationHelper');
const { AppError, sendSuccess } = require('../utils/responseHandler');

const EDITABLE_DONATION_STATUSES = ['Available', 'Requested'];

/**
 * Validate preparationTime and collectionDeadline rules for food safety coordination.
 * Note: Platform coordination checks do not certify food safety for consumption.
 */
const validateFoodDates = (preparationTime, collectionDeadline) => {
  const prepDate = new Date(preparationTime);
  const deadlineDate = new Date(collectionDeadline);

  if (Number.isNaN(prepDate.getTime())) {
    return 'preparationTime must be a valid date/time.';
  }
  if (Number.isNaN(deadlineDate.getTime())) {
    return 'collectionDeadline must be a valid date/time.';
  }
  if (deadlineDate <= prepDate) {
    return 'collectionDeadline must be later than preparationTime.';
  }
  if (deadlineDate <= new Date()) {
    return 'collectionDeadline must be in the future.';
  }
  return null;
};

/**
 * Cancel pending requests and notify affected NGOs when a donation is cancelled or deleted.
 */
const notifyAndCancelPendingRequests = async (donation, reasonMessage) => {
  const pendingRequests = await Request.find({
    donationId: donation._id,
    requestStatus: 'Pending',
  });

  if (pendingRequests.length === 0) return;

  await Request.updateMany(
    { donationId: donation._id, requestStatus: 'Pending' },
    { $set: { requestStatus: 'Cancelled', reviewedAt: new Date() } }
  );

  await createBulkNotifications(
    pendingRequests.map((reqDoc) => ({
      userId: reqDoc.ngoId,
      title: 'Donation Cancelled',
      message: reasonMessage,
      type: 'donation_cancelled',
    }))
  );
};

/**
 * POST /api/donations
 * Donor creates a surplus food donation.
 */
const createDonation = async (req, res, next) => {
  try {
    const {
      foodName,
      category,
      description,
      quantity,
      unit,
      preparationTime,
      preparedAt,
      pickupAddress,
      collectionDeadline,
      contactNumber,
    } = req.body;

    const resolvedPrepTime = preparationTime || preparedAt;
    const dateError = validateFoodDates(resolvedPrepTime, collectionDeadline);
    if (dateError) {
      return next(new AppError(dateError, 400));
    }

    const image = await resolveUploadedImageUrl(req);

    const donation = await Donation.create({
      donorId: req.user._id,
      foodName,
      category,
      description,
      quantity: Number(quantity),
      unit,
      image,
      preparationTime: new Date(resolvedPrepTime),
      pickupAddress,
      collectionDeadline: new Date(collectionDeadline),
      contactNumber,
      status: 'Available',
    });

    await donation.populate('donorId', 'name email phone address');

    return sendSuccess(res, 201, 'Donation created successfully', {
      donation,
      coordinationNotice:
        'FoodBridge coordinates donation logistics and does not certify food safety.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/donations
 * Browse available non-expired donations with search, category, location, sorting, and pagination.
 */
const getDonations = async (req, res, next) => {
  try {
    const {
      search,
      category,
      location,
      status,
      sortBy = 'collectionDeadline',
      order = 'asc',
      page = 1,
      limit = 10,
    } = req.query;

    const now = new Date();
    const filter = {
      collectionDeadline: { $gt: now },
    };

    if (status && DONATION_STATUSES.includes(status)) {
      filter.status = status;
    } else {
      // Default available listing includes Available & Requested (until approved/collected/delivered/cancelled)
      filter.status = { $in: ['Available', 'Requested'] };
    }

    if (category) {
      const categories = category
        .split(',')
        .map((c) => c.trim())
        .filter((c) => FOOD_CATEGORIES.includes(c));
      if (categories.length === 1) {
        filter.category = categories[0];
      } else if (categories.length > 1) {
        filter.category = { $in: categories };
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ foodName: regex }, { description: regex }];
    }

    if (location && location.trim()) {
      filter.pickupAddress = new RegExp(location.trim(), 'i');
    }

    const allowedSortFields = ['collectionDeadline', 'createdAt', 'preparationTime', 'quantity'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'collectionDeadline';
    const sortOrder = order === 'desc' ? -1 : 1;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .populate('donorId', 'name email phone address')
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Donation.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Available donations fetched successfully', {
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
 * GET /api/donations/my-donations
 * Donor views their own donations with optional status filter & pagination.
 */
const getMyDonations = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { donorId: req.user._id };

    if (status && DONATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [donations, total] = await Promise.all([
      Donation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Donation.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Donor donations fetched successfully', {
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
 * GET /api/donations/:id
 * Fetch a single donation by ID with donor details.
 */
const getDonationById = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id).populate(
      'donorId',
      'name email phone address'
    );

    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }

    return sendSuccess(res, 200, 'Donation fetched successfully', { donation });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/donations/:id
 * Donor updates an eligible donation (Available or Requested).
 */
const updateDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }

    if (donation.donorId.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to edit this donation.', 403));
    }

    if (!EDITABLE_DONATION_STATUSES.includes(donation.status)) {
      return next(
        new AppError(
          `Donations with status "${donation.status}" cannot be edited.`,
          400
        )
      );
    }

    const {
      foodName,
      category,
      description,
      quantity,
      unit,
      preparationTime,
      pickupAddress,
      collectionDeadline,
      contactNumber,
      status,
    } = req.body;

    const nextPrep = preparationTime ? new Date(preparationTime) : donation.preparationTime;
    const nextDeadline = collectionDeadline
      ? new Date(collectionDeadline)
      : donation.collectionDeadline;

    if (preparationTime || collectionDeadline) {
      const dateError = validateFoodDates(nextPrep, nextDeadline);
      if (dateError) {
        return next(new AppError(dateError, 400));
      }
    }

    if (req.file || req.body.image !== undefined) {
      donation.image = await resolveUploadedImageUrl(req);
    }

    if (foodName !== undefined) donation.foodName = foodName;
    if (category !== undefined) donation.category = category;
    if (description !== undefined) donation.description = description;
    if (quantity !== undefined) donation.quantity = Number(quantity);
    if (unit !== undefined) donation.unit = unit;
    if (preparationTime !== undefined) donation.preparationTime = nextPrep;
    if (pickupAddress !== undefined) donation.pickupAddress = pickupAddress;
    if (collectionDeadline !== undefined) donation.collectionDeadline = nextDeadline;
    if (contactNumber !== undefined) donation.contactNumber = contactNumber;

    // Allow donor to cancel an eligible donation via PUT as well
    if (status === 'Cancelled') {
      donation.status = 'Cancelled';
      await donation.save();
      await notifyAndCancelPendingRequests(
        donation,
        `Donation "${donation.foodName}" has been cancelled by the donor.`
      );
      return sendSuccess(res, 200, 'Donation cancelled successfully', { donation });
    }

    await donation.save();
    await donation.populate('donorId', 'name email phone address');

    return sendSuccess(res, 200, 'Donation updated successfully', { donation });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/donations/:id
 * Donor deletes an eligible donation (or Admin removes an inappropriate post).
 */
const deleteDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }

    const isOwner = donation.donorId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to delete this donation.', 403));
    }

    if (!isAdmin && !EDITABLE_DONATION_STATUSES.includes(donation.status)) {
      return next(
        new AppError(
          `Donations with status "${donation.status}" cannot be deleted.`,
          400
        )
      );
    }

    await notifyAndCancelPendingRequests(
      donation,
      `Donation "${donation.foodName}" is no longer available because it was removed.`
    );

    await Donation.findByIdAndDelete(donation._id);

    return sendSuccess(res, 200, 'Donation deleted successfully', {
      deletedDonationId: donation._id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDonation,
  getDonations,
  getMyDonations,
  getDonationById,
  updateDonation,
  deleteDonation,
};
