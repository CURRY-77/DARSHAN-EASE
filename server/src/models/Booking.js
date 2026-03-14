/**
 * Booking Model
 * Links users to temples and darshan slots
 */

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: [true, 'Temple reference is required'],
    },
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DarshanSlot',
      required: [true, 'Slot reference is required'],
    },
    bookingNumber: {
      type: String,
      unique: true,
    },
    numberOfPersons: {
      type: Number,
      required: [true, 'Number of persons is required'],
      min: [1, 'At least 1 person required'],
      max: [10, 'Maximum 10 persons per booking'],
    },
    poojaType: {
      type: String,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'],
      default: 'CONFIRMED',
    },
    specialRequests: {
      type: String,
      maxlength: [500, 'Special requests cannot exceed 500 characters'],
    },
    visitDate: {
      type: Date,
      required: true,
    },
    visitTime: {
      type: String,
      required: true,
    },
    contactInfo: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
    },
    cancellationReason: {
      type: String,
    },
    cancelledAt: {
      type: Date,
    },
    qrCode: {
      type: String, // Base64 or URL for QR code
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ temple: 1, visitDate: 1 });
bookingSchema.index({ slot: 1 });
bookingSchema.index({ bookingNumber: 1 });

// ─── Pre-save: Generate Booking Number ───────────────────────────────────────
bookingSchema.pre('save', function (next) {
  if (this.isNew && !this.bookingNumber) {
    // Format: DE-YYYYMMDD-XXXXX (DE = DarshanEase)
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    this.bookingNumber = `DE-${dateStr}-${randomStr}`;
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
