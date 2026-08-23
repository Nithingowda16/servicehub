const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
} = require('../controllers/bookingController');
const { authenticateUser, authorizeRole } = require('../middleware/authMiddleware');

router.use(authenticateUser);

router.post('/', authorizeRole('CUSTOMER'), createBooking);
router.get('/', getMyBookings);
router.get('/:id', getBookingById);
router.put('/:id/status', authorizeRole('PROVIDER', 'ADMIN'), updateBookingStatus);
router.put('/:id/cancel', cancelBooking);

module.exports = router;
