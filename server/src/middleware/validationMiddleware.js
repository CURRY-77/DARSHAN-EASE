/**
 * Request Validation Middleware using express-validator
 * Centralized validation rules for all major entities
 */

const { body, param, query, validationResult } = require('express-validator');

/**
 * Processes validation results and returns 400 if errors exist
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// ── Auth Validators ───────────────────────────────────────────────────────────
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  body('phone')
    .optional()
    .matches(/^[0-9]{10}$/).withMessage('Phone must be a 10-digit number'),
  validate,
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

// ── Temple Validators ─────────────────────────────────────────────────────────
const templeValidation = [
  body('name').trim().notEmpty().withMessage('Temple name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('deity').trim().notEmpty().withMessage('Deity name is required'),
  body('location.address').notEmpty().withMessage('Address is required'),
  body('location.city').notEmpty().withMessage('City is required'),
  body('location.state').notEmpty().withMessage('State is required'),
  validate,
];

// ── DarshanSlot Validators ────────────────────────────────────────────────────
const slotValidation = [
  body('temple').notEmpty().withMessage('Temple ID is required').isMongoId().withMessage('Invalid temple ID'),
  body('date').notEmpty().withMessage('Date is required').isISO8601().withMessage('Invalid date format'),
  body('startTime').notEmpty().withMessage('Start time is required').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid start time format (HH:MM)'),
  body('endTime').notEmpty().withMessage('End time is required').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid end time format (HH:MM)'),
  body('totalCapacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('poojaType').notEmpty().withMessage('Pooja type is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  validate,
];

// ── Booking Validators ────────────────────────────────────────────────────────
const bookingValidation = [
  body('temple').notEmpty().isMongoId().withMessage('Valid temple ID is required'),
  body('slot').notEmpty().isMongoId().withMessage('Valid slot ID is required'),
  body('numberOfPersons').isInt({ min: 1, max: 10 }).withMessage('Number of persons must be 1–10'),
  body('contactInfo.name').notEmpty().withMessage('Contact name is required'),
  body('contactInfo.phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone required'),
  body('contactInfo.email').isEmail().withMessage('Valid email required'),
  validate,
];

// ── Donation Validators ───────────────────────────────────────────────────────
const donationValidation = [
  body('temple').notEmpty().isMongoId().withMessage('Valid temple ID is required'),
  body('amount').isFloat({ min: 1 }).withMessage('Donation amount must be at least ₹1'),
  body('donationType')
    .optional()
    .isIn(['GENERAL', 'ANNA_PRASAD', 'RENOVATION', 'PUJA_SAMAGRI', 'FESTIVALS', 'OTHER'])
    .withMessage('Invalid donation type'),
  validate,
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  templeValidation,
  slotValidation,
  bookingValidation,
  donationValidation,
};
