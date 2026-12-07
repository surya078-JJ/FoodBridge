const express = require('express');
const { body } = require('express-validator');
const {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  cancelRequest,
} = require('../controllers/requestController');
const { getAdminRequests } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', (req, res, next) => {
  if (req.user.role === 'ngo') return getMyRequests(req, res, next);
  if (req.user.role === 'donor') return getReceivedRequests(req, res, next);
  if (req.user.role === 'admin') return getAdminRequests(req, res, next);
  return next();
});

router.post(
  '/',
  roleMiddleware('ngo'),
  [
    body('donationId').isMongoId().withMessage('Valid donationId is required'),
    body('notes').optional().trim().isLength({ max: 500 }),
    body('note').optional().trim().isLength({ max: 500 }),
  ],
  validateRequest,
  createRequest
);

router.get('/my-requests', roleMiddleware('ngo'), getMyRequests);
router.get('/received', roleMiddleware('donor'), getReceivedRequests);
router.get('/:id', getRequestById);

router.patch('/:id/approve', roleMiddleware('donor'), approveRequest);
router.patch('/:id/reject', roleMiddleware('donor'), rejectRequest);
router.patch('/:id/cancel', roleMiddleware('ngo'), cancelRequest);

module.exports = router;
