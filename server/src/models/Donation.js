/**
 * Donation Model
 * Stores donation records linked to users and temples
 */

const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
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
    amount: {
      type: Number,
      required: [true, 'Donation amount is required'],
      min: [1, 'Minimum donation amount is ₹1'],
    },
    donationType: {
      type: String,
      enum: ['GENERAL', 'ANNA_PRASAD', 'RENOVATION', 'PUJA_SAMAGRI', 'FESTIVALS', 'OTHER'],
      default: 'GENERAL',
    },
    message: {
      type: String,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      trim: true,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    transactionId: {
      type: String,
      unique: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'SUCCESS', 'FAILED'],
      default: 'SUCCESS', // Simulate success for now
    },
    receiptNumber: {
      type: String,
      unique: true,
    },
    contactInfo: {
      name: String,
      email: String,
      phone: String,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
donationSchema.index({ user: 1 });
donationSchema.index({ temple: 1 });
donationSchema.index({ paymentStatus: 1 });
donationSchema.index({ createdAt: -1 });

// ─── Pre-save: Generate Receipt Number & Transaction ID ───────────────────────
donationSchema.pre('save', function (next) {
  if (this.isNew) {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = Math.random().toString(36).substring(2, 9).toUpperCase();
    this.receiptNumber = `RCPT-${dateStr}-${randomStr}`;
    this.transactionId = `TXN-${Date.now()}-${randomStr}`;
  }
  next();
});

module.exports = mongoose.model('Donation', donationSchema);
