/**
 * DarshanSlot Model
 * Represents a time slot for temple darshan with capacity management
 */

const mongoose = require('mongoose');

const darshanSlotSchema = new mongoose.Schema(
  {
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: [true, 'Temple reference is required'],
    },
    date: {
      type: Date,
      required: [true, 'Slot date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'],
    },
    totalCapacity: {
      type: Number,
      required: [true, 'Total capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    availableSeats: {
      type: Number,
      required: true,
    },
    poojaType: {
      type: String,
      required: [true, 'Pooja type is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'FULL', 'CANCELLED', 'COMPLETED'],
      default: 'ACTIVE',
    },
    isSpecialDarshan: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
darshanSlotSchema.index({ temple: 1, date: 1 });
darshanSlotSchema.index({ date: 1, status: 1 });
darshanSlotSchema.index({ temple: 1, date: 1, startTime: 1 });

// ─── Pre-save: Set availableSeats equal to totalCapacity on creation ──────────
darshanSlotSchema.pre('save', function (next) {
  if (this.isNew) {
    this.availableSeats = this.totalCapacity;
  }
  next();
});

// ─── Virtual: isFull ─────────────────────────────────────────────────────────
darshanSlotSchema.virtual('isFull').get(function () {
  return this.availableSeats <= 0;
});

// ─── Instance Method: Decrement Seat ─────────────────────────────────────────
darshanSlotSchema.methods.decrementSeat = async function () {
  if (this.availableSeats <= 0) {
    throw new Error('No available seats in this slot');
  }
  this.availableSeats -= 1;
  if (this.availableSeats === 0) {
    this.status = 'FULL';
  }
  await this.save();
};

// ─── Instance Method: Restore Seat (on cancellation) ─────────────────────────
darshanSlotSchema.methods.restoreSeat = async function () {
  if (this.availableSeats < this.totalCapacity) {
    this.availableSeats += 1;
    if (this.status === 'FULL') {
      this.status = 'ACTIVE';
    }
    await this.save();
  }
};

module.exports = mongoose.model('DarshanSlot', darshanSlotSchema);
