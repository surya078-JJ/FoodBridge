const mongoose = require('mongoose');

const TASK_STATUSES = ['Assigned', 'Accepted', 'Collected', 'Delivered', 'Cancelled'];

const volunteerTaskSchema = new mongoose.Schema(
  {
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: [true, 'Donation ID is required'],
    },
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Volunteer ID is required'],
    },
    ngoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
      maxlength: [300, 'Pickup address cannot exceed 300 characters'],
    },
    deliveryAddress: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
      maxlength: [300, 'Delivery address cannot exceed 300 characters'],
    },
    taskStatus: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: `taskStatus must be one of: ${TASK_STATUSES.join(', ')}`,
      },
      default: 'Assigned',
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    collectedAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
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

// Prevent duplicate active or completed task assignments for the same donation
volunteerTaskSchema.index(
  { donationId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      taskStatus: { $in: ['Assigned', 'Accepted', 'Collected', 'Delivered'] },
    },
  }
);

volunteerTaskSchema.index({ volunteerId: 1, taskStatus: 1, assignedAt: -1 });

const VolunteerTask = mongoose.model('VolunteerTask', volunteerTaskSchema);

module.exports = {
  VolunteerTask,
  TASK_STATUSES,
};
