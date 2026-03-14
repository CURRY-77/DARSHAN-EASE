/**
 * User Routes (Admin-only management)
 * GET /api/users, /api/users/:id, PUT, DELETE
 */

const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser, getUserStats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All user-management routes require Admin role
router.use(protect, authorize('ADMIN'));

router.get('/stats', getUserStats);
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
