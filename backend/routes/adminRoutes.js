const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllProviders,
  toggleProviderVerification,
  getAllServices,
  toggleServiceStatus,
  getAllBookings,
} = require('../controllers/adminController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.use(authenticateUser);
router.use(authorizeRole('ADMIN'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/providers', getAllProviders);
router.put('/providers/:id/verify', toggleProviderVerification);
router.get('/services', getAllServices);
router.put('/services/:id/toggle-status', toggleServiceStatus);
router.get('/bookings', getAllBookings);

module.exports = router;
