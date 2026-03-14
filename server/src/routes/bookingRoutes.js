/**
 * Booking Routes
 * GET/POST/PUT /api/bookings
 */

const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  getBookingStats,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { bookingValidation } = require('../middleware/validationMiddleware');

// User routes (all protected)
router.use(protect);

router.post('/', bookingValidation, createBooking);
router.get('/my', getMyBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);

// Admin/Organizer routes
router.get('/', authorize('ADMIN', 'ORGANIZER'), getAllBookings);
router.get('/admin/stats', authorize('ADMIN'), getBookingStats);

module.exports = router;
