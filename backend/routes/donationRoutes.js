const express = require('express');
const { body } = require('express-validator');
const { FOOD_CATEGORIES } = require('../models/Donation');
const {
  createDonation,
  getDonations,
  getMyDonations,
  getDonationById,
  updateDonation,
  deleteDonation,
} = require('../controllers/donationController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

// Public / NGO browse endpoint (auto-excludes expired donations)
router.get('/', getDonations);

// Donor's own donations (must come before /:id)
router.get('/my-donations', authMiddleware, roleMiddleware('donor'), getMyDonations);

// Single donation details
router.get('/:id', getDonationById);

// Create donation (Donor only, supports multipart/form-data or JSON)
router.post(
  '/',
  authMiddleware,
  roleMiddleware('donor'),
  uploadSingleImage,
  [
    body('foodName').trim().notEmpty().withMessage('foodName is required'),
    body('category')
      .isIn(FOOD_CATEGORIES)
      .withMessage(`category must be one of: ${FOOD_CATEGORIES.join(', ')}`),
    body('description').trim().notEmpty().withMessage('description is required'),
    body('quantity')
      .isFloat({ gt: 0 })
      .withMessage('quantity must be a number greater than 0'),
    body('unit').trim().notEmpty().withMessage('unit is required'),
    body('preparationTime')
      .custom((value, { req }) => {
        if (!value && !req.body.preparedAt) {
          throw new Error('preparationTime is required');
        }
        return true;
      }),
    body('pickupAddress').trim().notEmpty().withMessage('pickupAddress is required'),
    body('collectionDeadline').notEmpty().withMessage('collectionDeadline is required'),
    body('contactNumber')
      .trim()
      .notEmpty()
      .withMessage('contactNumber is required')
      .isLength({ min: 7, max: 20 }),
  ],
  validateRequest,
  createDonation
);

// Update eligible donation (Owning donor only)
router.put(
  '/:id',
  authMiddleware,
  roleMiddleware('donor'),
  uploadSingleImage,
  [
    body('foodName').optional().trim().notEmpty().withMessage('foodName cannot be empty'),
    body('category')
      .optional()
      .isIn(FOOD_CATEGORIES)
      .withMessage(`category must be one of: ${FOOD_CATEGORIES.join(', ')}`),
    body('description').optional().trim().notEmpty().withMessage('description cannot be empty'),
    body('quantity')
      .optional()
      .isFloat({ gt: 0 })
      .withMessage('quantity must be greater than 0'),
    body('unit').optional().trim().notEmpty().withMessage('unit cannot be empty'),
    body('pickupAddress')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('pickupAddress cannot be empty'),
    body('contactNumber')
      .optional()
      .trim()
      .isLength({ min: 7, max: 20 })
      .withMessage('contactNumber must be between 7 and 20 characters'),
  ],
  validateRequest,
  updateDonation
);

// Delete eligible donation (Owning donor or Admin)
router.delete('/:id', authMiddleware, roleMiddleware('donor', 'admin'), deleteDonation);

module.exports = router;
