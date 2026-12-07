const { Donation } = require('../models/Donation');
const { Request, REQUEST_STATUSES } = require('../models/Request');
const { createNotification, createBulkNotifications } = require('../utils/notificationHelper');
const { AppError, sendSuccess } = require('../utils/responseHandler');

/**
 * POST /api/requests
 * NGO submits a request for an available, non-expired donation.
 */
const createRequest = async (req, res, next) => {
  try {
    const { donationId, notes, note } = req.body;
    const resolvedNotes = notes !== undefined ? notes : note || '';

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return next(new AppError('Donation not found.', 404));
    }

    if (donation.status === 'Cancelled' || donation.status === 'Delivered') {
      return next(
        new AppError(`Cannot request a donation with status "${donation.status}".`, 400)
      );
    }

    if (!['Available', 'Requested'].includes(donation.status)) {
      return next(
        new AppError(
          `Donation is currently "${donation.status}" and is no longer accepting requests.`,
          409
        )
      );
    }

    if (new Date() >= new Date(donation.collectionDeadline)) {
      return next(new AppError('Cannot request an expired donation.', 400));
    }

    const existingActiveRequest = await Request.findOne({
      donationId: donation._id,
      ngoId: req.user._id,
      requestStatus: { $in: ['Pending', 'Approved'] },
    });

    if (existingActiveRequest) {
      return next(
        new AppError('You have already submitted an active request for this donation.', 409)
      );
    }

    const requestDoc = await Request.create({
      donationId: donation._id,
      ngoId: req.user._id,
      notes: resolvedNotes,
      requestStatus: 'Pending',
      requestedAt: new Date(),
    });

    // Transition donation from Available -> Requested atomically
    await Donation.updateOne(
      { _id: donation._id, status: 'Available' },
      { $set: { status: 'Requested' } }
    );

    await createNotification({
      userId: donation.donorId,
      title: 'New NGO Donation Request',
      message: `${req.user.name} has requested your donation "${donation.foodName}".`,
      type: 'request_created',
    });

    await requestDoc.populate([
      { path: 'donationId', select: 'foodName category quantity unit status collectionDeadline pickupAddress donorId' },
      { path: 'ngoId', select: 'name email phone address' },
    ]);

    return sendSuccess(res, 201, 'Donation request submitted successfully', {
      request: requestDoc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/requests/my-requests
 * NGO views requests they have submitted.
 */
const getMyRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { ngoId: req.user._id };

    if (status && REQUEST_STATUSES.includes(status)) {
      filter.requestStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [requests, total] = await Promise.all([
      Request.find(filter)
        .populate({
          path: 'donationId',
          populate: { path: 'donorId', select: 'name email phone address' },
        })
        .sort({ requestedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Request.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'NGO requests fetched successfully', {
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
 * GET /api/requests/received
 * Donor views all requests received for their donations.
 */
const getReceivedRequests = async (req, res, next) => {
  try {
    const { status, donationId, page = 1, limit = 10 } = req.query;

    const donorDonations = await Donation.find({ donorId: req.user._id }).select('_id');
    const donorDonationIds = donorDonations.map((d) => d._id);

    const filter = {
      donationId: donationId
        ? { $in: donorDonationIds.filter((id) => id.toString() === donationId) }
        : { $in: donorDonationIds },
    };

    if (status && REQUEST_STATUSES.includes(status)) {
      filter.requestStatus = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [requests, total] = await Promise.all([
      Request.find(filter)
        .populate({
          path: 'donationId',
          select: 'foodName category quantity unit status collectionDeadline pickupAddress donorId',
          populate: { path: 'donorId', select: 'name email phone address' },
        })
        .populate('ngoId', 'name email phone address')
        .sort({ requestedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Request.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Received donation requests fetched successfully', {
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
 * GET /api/requests/:id
 * Fetch a single request (accessible to owning NGO, owning Donor, or Admin).
 */
const getRequestById = async (req, res, next) => {
  try {
    const requestDoc = await Request.findById(req.params.id)
      .populate({
        path: 'donationId',
        populate: { path: 'donorId', select: 'name email phone address' },
      })
      .populate('ngoId', 'name email phone address');

    if (!requestDoc) {
      return next(new AppError('Request not found.', 404));
    }

    const isNgoOwner = requestDoc.ngoId?._id.toString() === req.user._id.toString();
    const isDonorOwner =
      requestDoc.donationId?.donorId?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isNgoOwner && !isDonorOwner && !isAdmin) {
      return next(new AppError('You are not authorized to view this request.', 403));
    }

    return sendSuccess(res, 200, 'Request fetched successfully', { request: requestDoc });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/requests/:id/approve
 * Donor atomically approves one NGO request and prevents duplicate approvals on the same donation.
 */
const approveRequest = async (req, res, next) => {
  try {
    const requestDoc = await Request.findById(req.params.id);
    if (!requestDoc) {
      return next(new AppError('Request not found.', 404));
    }

    const donation = await Donation.findById(requestDoc.donationId);
    if (!donation) {
      return next(new AppError('Associated donation not found.', 404));
    }

    if (donation.donorId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the owning donor can approve this request.', 403));
    }

    if (requestDoc.requestStatus !== 'Pending') {
      return next(
        new AppError(
          `Request cannot be approved because its status is "${requestDoc.requestStatus}".`,
          409
        )
      );
    }

    if (new Date() >= new Date(donation.collectionDeadline)) {
      return next(new AppError('Cannot approve request for an expired donation.', 400));
    }

    const previousDonationStatus = donation.status;

    // Atomic conditional update: succeeds ONLY if donation is still Available or Requested and unexpired
    const claimedDonation = await Donation.findOneAndUpdate(
      {
        _id: donation._id,
        status: { $in: ['Available', 'Requested'] },
        collectionDeadline: { $gt: new Date() },
      },
      { $set: { status: 'Approved' } },
      { new: true }
    );

    if (!claimedDonation) {
      return next(
        new AppError(
          'Donation has already been approved for another NGO, cancelled, or expired.',
          409
        )
      );
    }

    let approvedRequest;
    try {
      approvedRequest = await Request.findOneAndUpdate(
        { _id: requestDoc._id, requestStatus: 'Pending' },
        { $set: { requestStatus: 'Approved', reviewedAt: new Date() } },
        { new: true }
      );
    } catch (err) {
      // Roll back donation status on partial unique index conflict or error
      await Donation.updateOne(
        { _id: donation._id, status: 'Approved' },
        { $set: { status: previousDonationStatus } }
      );
      if (err.code === 11000) {
        return next(
          new AppError('Another NGO request has already been approved for this donation.', 409)
        );
      }
      throw err;
    }

    if (!approvedRequest) {
      await Donation.updateOne(
        { _id: donation._id, status: 'Approved' },
        { $set: { status: previousDonationStatus } }
      );
      return next(new AppError('Request is no longer pending.', 409));
    }

    // Automatically reject all other Pending requests for the same donation
    const competingPending = await Request.find({
      donationId: donation._id,
      _id: { $ne: approvedRequest._id },
      requestStatus: 'Pending',
    });

    if (competingPending.length > 0) {
      await Request.updateMany(
        {
          donationId: donation._id,
          _id: { $ne: approvedRequest._id },
          requestStatus: 'Pending',
        },
        { $set: { requestStatus: 'Rejected', reviewedAt: new Date() } }
      );

      await createBulkNotifications(
        competingPending.map((other) => ({
          userId: other.ngoId,
          title: 'Request Not Approved',
          message: `Your request for "${donation.foodName}" was rejected because another NGO was approved.`,
          type: 'request_rejected',
        }))
      );
    }

    await createNotification({
      userId: approvedRequest.ngoId,
      title: 'Donation Request Approved',
      message: `Your request for "${donation.foodName}" has been approved by the donor.`,
      type: 'request_approved',
    });

    await approvedRequest.populate([
      {
        path: 'donationId',
        select: 'foodName category quantity unit status pickupAddress collectionDeadline donorId',
        populate: { path: 'donorId', select: 'name email phone address' },
      },
      { path: 'ngoId', select: 'name email phone address' },
    ]);

    return sendSuccess(res, 200, 'Request approved successfully', {
      request: approvedRequest,
      donation: claimedDonation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/requests/:id/reject
 * Donor rejects a pending NGO request.
 */
const rejectRequest = async (req, res, next) => {
  try {
    const requestDoc = await Request.findById(req.params.id);
    if (!requestDoc) {
      return next(new AppError('Request not found.', 404));
    }

    const donation = await Donation.findById(requestDoc.donationId);
    if (!donation) {
      return next(new AppError('Associated donation not found.', 404));
    }

    if (donation.donorId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the owning donor can reject this request.', 403));
    }

    if (requestDoc.requestStatus !== 'Pending') {
      return next(
        new AppError(
          `Request cannot be rejected because its status is "${requestDoc.requestStatus}".`,
          400
        )
      );
    }

    requestDoc.requestStatus = 'Rejected';
    requestDoc.reviewedAt = new Date();
    await requestDoc.save();

    // If no other pending requests remain and donation was Requested, revert to Available
    const remainingPending = await Request.countDocuments({
      donationId: donation._id,
      requestStatus: 'Pending',
    });

    if (remainingPending === 0 && donation.status === 'Requested') {
      await Donation.updateOne(
        { _id: donation._id, status: 'Requested' },
        { $set: { status: 'Available' } }
      );
    }

    await createNotification({
      userId: requestDoc.ngoId,
      title: 'Donation Request Rejected',
      message: `Your request for "${donation.foodName}" was rejected by the donor.`,
      type: 'request_rejected',
    });

    await requestDoc.populate([
      {
        path: 'donationId',
        select: 'foodName category quantity unit status donorId',
        populate: { path: 'donorId', select: 'name email phone address' },
      },
      { path: 'ngoId', select: 'name email phone address' },
    ]);

    return sendSuccess(res, 200, 'Request rejected successfully', {
      request: requestDoc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/requests/:id/cancel
 * NGO cancels their own eligible request (Pending, or Approved prior to collection).
 */
const cancelRequest = async (req, res, next) => {
  try {
    const requestDoc = await Request.findById(req.params.id);
    if (!requestDoc) {
      return next(new AppError('Request not found.', 404));
    }

    if (requestDoc.ngoId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the NGO that created this request can cancel it.', 403));
    }

    if (!['Pending', 'Approved'].includes(requestDoc.requestStatus)) {
      return next(
        new AppError(
          `Request with status "${requestDoc.requestStatus}" cannot be cancelled.`,
          400
        )
      );
    }

    const donation = await Donation.findById(requestDoc.donationId);
    if (
      requestDoc.requestStatus === 'Approved' &&
      donation &&
      ['Collected', 'Delivered'].includes(donation.status)
    ) {
      return next(
        new AppError('Cannot cancel an approved request after food has been collected or delivered.', 400)
      );
    }

    const wasApproved = requestDoc.requestStatus === 'Approved';
    requestDoc.requestStatus = 'Cancelled';
    requestDoc.reviewedAt = new Date();
    await requestDoc.save();

    if (donation) {
      if (wasApproved && donation.status === 'Approved') {
        await Donation.updateOne(
          { _id: donation._id, status: 'Approved' },
          { $set: { status: 'Available' } }
        );
      } else if (donation.status === 'Requested') {
        const remainingPending = await Request.countDocuments({
          donationId: donation._id,
          requestStatus: 'Pending',
        });
        if (remainingPending === 0) {
          await Donation.updateOne(
            { _id: donation._id, status: 'Requested' },
            { $set: { status: 'Available' } }
          );
        }
      }

      await createNotification({
        userId: donation.donorId,
        title: 'NGO Request Cancelled',
        message: `${req.user.name} cancelled their request for "${donation.foodName}".`,
        type: 'donation_cancelled',
      });
    }

    return sendSuccess(res, 200, 'Request cancelled successfully', {
      request: requestDoc,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  cancelRequest,
};
