const express = require('express');
const { body } = require('express-validator');
const {
  getAvailableVolunteers,
  assignVolunteerTask,
  getTasksByRole,
  getMyTasks,
  getTaskById,
  acceptTask,
  collectTask,
  deliverTask,
} = require('../controllers/volunteerController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get(
  '/volunteers',
  roleMiddleware('admin', 'donor', 'ngo'),
  getAvailableVolunteers
);

router.get('/', getTasksByRole);

router.post(
  '/',
  roleMiddleware('admin', 'donor', 'ngo'),
  [
    body('donationId').isMongoId().withMessage('Valid donationId is required'),
    body('volunteerId').optional().isMongoId().withMessage('Valid volunteerId is required'),
    body('pickupAddress').optional().trim(),
    body('deliveryAddress').optional().trim(),
  ],
  validateRequest,
  assignVolunteerTask
);

router.get('/my-tasks', roleMiddleware('volunteer'), getMyTasks);
router.get('/:id', getTaskById);

router.patch('/:id/accept', roleMiddleware('volunteer'), acceptTask);
router.patch('/:id/collect', roleMiddleware('volunteer'), collectTask);
router.patch('/:id/deliver', roleMiddleware('volunteer'), deliverTask);

module.exports = router;
