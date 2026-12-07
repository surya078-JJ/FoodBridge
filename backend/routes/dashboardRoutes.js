const express = require('express');
const {
  getDonorDashboard,
  getNgoDashboard,
  getVolunteerDashboard,
} = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/donor', roleMiddleware('donor'), getDonorDashboard);
router.get('/ngo', roleMiddleware('ngo'), getNgoDashboard);
router.get('/volunteer', roleMiddleware('volunteer'), getVolunteerDashboard);

module.exports = router;
