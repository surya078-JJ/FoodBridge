const express = require('express');
const {
  getAdminDashboard,
  getAdminUsers,
  getAdminDonations,
  removeDonationByAdmin,
  getAdminRequests,
  getAdminReports,
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.get('/donations', getAdminDonations);
router.delete('/donations/:id', removeDonationByAdmin);
router.get('/requests', getAdminRequests);
router.get('/reports', getAdminReports);

module.exports = router;
