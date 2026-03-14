/**
 * DarshanSlot Routes
 * GET /api/slots (public), POST/PUT/DELETE (Admin/Organizer)
 */

const express = require('express');
const router = express.Router();
const {
  getAllSlots,
  getSlotsByTemple,
  getSlotById,
  createSlot,
  updateSlot,
  deleteSlot,
} = require('../controllers/slotController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { slotValidation } = require('../middleware/validationMiddleware');

// Public routes
router.get('/', getAllSlots);
router.get('/temple/:templeId', getSlotsByTemple);
router.get('/:id', getSlotById);

// Protected routes (Admin/Organizer)
router.post('/', protect, authorize('ADMIN', 'ORGANIZER'), slotValidation, createSlot);
router.put('/:id', protect, authorize('ADMIN', 'ORGANIZER'), updateSlot);
router.delete('/:id', protect, authorize('ADMIN', 'ORGANIZER'), deleteSlot);

module.exports = router;
