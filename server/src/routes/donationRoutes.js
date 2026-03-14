/**
 * Donation Routes
 * POST, GET /api/donations
 */

const express = require('express');
const router = express.Router();
const {
  createDonation,
  getMyDonations,
  getAllDonations,
  getDonationsByTemple,
  getDonationStats,
} = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { donationValidation } = require('../middleware/validationMiddleware');

// Public routes
router.get('/temple/:templeId', getDonationsByTemple);

// Protected user routes
router.use(protect);
router.post('/', donationValidation, createDonation);
router.get('/my', getMyDonations);

// Admin routes
router.get('/', authorize('ADMIN'), getAllDonations);
router.get('/admin/stats', authorize('ADMIN'), getDonationStats);

module.exports = router;
