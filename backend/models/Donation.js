const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Cooked Food',
  'Vegetables',
  'Fruits',
  'Bakery Items',
  'Packaged Food',
  'Others',
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Dairy & Beverages',
];

const DONATION_STATUSES = [
  'Available',
  'Requested',
  'Approved',
  'Collected',
  'Delivered',
  'Cancelled',
];

const donationSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Donor ID is required'],
    },
    foodName: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      minlength: [2, 'Food name must be at least 2 characters'],
      maxlength: [150, 'Food name cannot exceed 150 characters'],
    },
    category: {
      type: String,
      enum: {
        values: FOOD_CATEGORIES,
        message: `Category must be one of: ${FOOD_CATEGORIES.join(', ')}`,
      },
      required: [true, 'Food category is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be greater than 0'],
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
      maxlength: [30, 'Unit cannot exceed 30 characters'],
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    preparationTime: {
      type: Date,
      required: [true, 'Preparation or packing time is required'],
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
      maxlength: [300, 'Pickup address cannot exceed 300 characters'],
    },
    collectionDeadline: {
      type: Date,
      required: [true, 'Collection deadline is required'],
      validate: {
        validator: function validateDeadline(value) {
          if (!this.preparationTime || !value) return true;
          return new Date(value) > new Date(this.preparationTime);
        },
        message: 'Collection deadline must be later than preparation time',
      },
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      minlength: [7, 'Contact number must be at least 7 characters'],
      maxlength: [20, 'Contact number cannot exceed 20 characters'],
    },
    status: {
      type: String,
      enum: {
        values: DONATION_STATUSES,
        message: `Status must be one of: ${DONATION_STATUSES.join(', ')}`,
      },
      default: 'Available',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

donationSchema.virtual('isExpired').get(function getIsExpired() {
  return this.collectionDeadline ? new Date() > new Date(this.collectionDeadline) : false;
});

donationSchema.index({ status: 1, collectionDeadline: 1 });
donationSchema.index({ donorId: 1, createdAt: -1 });
donationSchema.index({ category: 1 });
donationSchema.index({ foodName: 'text', pickupAddress: 'text' });

const Donation = mongoose.model('Donation', donationSchema);

module.exports = {
  Donation,
  FOOD_CATEGORIES,
  DONATION_STATUSES,
};
