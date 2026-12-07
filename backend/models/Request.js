const mongoose = require('mongoose');

const REQUEST_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled'];

const requestSchema = new mongoose.Schema(
  {
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: [true, 'Donation ID is required'],
    },
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'NGO ID is required'],
    },
    requestStatus: {
      type: String,
      enum: {
        values: REQUEST_STATUSES,
        message: `requestStatus must be one of: ${REQUEST_STATUSES.join(', ')}`,
      },
      default: 'Pending',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent more than one Approved request for the same donation at the database level
requestSchema.index(
  { donationId: 1 },
  { unique: true, partialFilterExpression: { requestStatus: 'Approved' } }
);

// Prevent the same NGO from having duplicate Pending requests for the same donation
requestSchema.index(
  { donationId: 1, ngoId: 1 },
  { unique: true, partialFilterExpression: { requestStatus: 'Pending' } }
);

requestSchema.index({ ngoId: 1, requestStatus: 1, requestedAt: -1 });

const Request = mongoose.model('Request', requestSchema);

module.exports = {
  Request,
  REQUEST_STATUSES,
};
