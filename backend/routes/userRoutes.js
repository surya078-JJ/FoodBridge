const express = require('express');
const { body } = require('express-validator');
const {
  getProfile,
  updateProfile,
  getAllUsers,
  createUserByAdmin,
  getUserById,
  updateUserStatus,
  updateUserRole,
  deleteUser,
} = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

// Authenticated user profile routes
router.get('/profile', authMiddleware, getProfile);

router.put(
  '/profile',
  authMiddleware,
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters'),
    body('phone')
      .optional()
      .trim()
      .isLength({ min: 7, max: 20 })
      .withMessage('Phone must be between 7 and 20 characters'),
    body('address')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Address cannot be empty'),
  ],
  validateRequest,
  updateProfile
);

// Admin-only user management routes
router.use(authMiddleware, roleMiddleware('admin'));

router.get('/', getAllUsers);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('phone').trim().notEmpty().withMessage('Phone is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('role')
      .isIn(['donor', 'ngo', 'volunteer', 'admin'])
      .withMessage('Role must be donor, ngo, volunteer, or admin'),
  ],
  validateRequest,
  createUserByAdmin
);

router.get('/:id', getUserById);

router.patch(
  '/:id/status',
  [
    body('accountStatus')
      .optional()
      .isIn(['active', 'inactive', 'Active', 'Suspended'])
      .withMessage('accountStatus must be active or inactive'),
    body('status')
      .optional()
      .isIn(['active', 'inactive', 'Active', 'Suspended'])
      .withMessage('status must be active or inactive'),
  ],
  validateRequest,
  updateUserStatus
);

router.patch(
  '/:id/role',
  [
    body('role')
      .isIn(['donor', 'ngo', 'volunteer', 'admin'])
      .withMessage('Role must be donor, ngo, volunteer, or admin'),
  ],
  validateRequest,
  updateUserRole
);

router.delete('/:id', deleteUser);

module.exports = router;
