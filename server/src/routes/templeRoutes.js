/**
 * Temple Routes
 * GET /api/temples (public), POST/PUT/DELETE (Admin/Organizer)
 */

const express = require('express');
const router = express.Router();
const {
  getAllTemples,
  getFeaturedTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple,
  getTempleStats,
} = require('../controllers/templeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { templeValidation } = require('../middleware/validationMiddleware');

// Public routes
router.get('/featured', getFeaturedTemples);
router.get('/', getAllTemples);
router.get('/:id', getTempleById);

// Protected routes (Admin/Organizer)
router.post('/', protect, authorize('ADMIN', 'ORGANIZER'), templeValidation, createTemple);
router.put('/:id', protect, authorize('ADMIN', 'ORGANIZER'), updateTemple);
router.delete('/:id', protect, authorize('ADMIN'), deleteTemple);

// Stats (Admin only)
router.get('/admin/stats', protect, authorize('ADMIN'), getTempleStats);

module.exports = router;
