/**
 * Temple Model
 * Stores temple information, location, images, and pooja types
 */

const mongoose = require('mongoose');

const poojaTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  price: { type: Number, required: true, min: 0 },
  duration: { type: Number, default: 30 }, // in minutes
});

const templeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Temple name is required'],
      trim: true,
      unique: true,
      maxlength: [100, 'Temple name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Temple description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    deity: {
      type: String,
      required: [true, 'Deity name is required'],
      trim: true,
    },
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    images: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
      },
    ],
    poojaTypes: [poojaTypeSchema],
    timings: {
      morning: {
        open: { type: String, default: '06:00' },
        close: { type: String, default: '12:00' },
      },
      evening: {
        open: { type: String, default: '16:00' },
        close: { type: String, default: '21:00' },
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    dressCode: {
      type: String,
      default: 'Traditional attire preferred',
    },
    phone: String,
    website: String,
    specialNotes: String,
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
templeSchema.index({ name: 'text', description: 'text', deity: 'text' });
templeSchema.index({ 'location.city': 1 });
templeSchema.index({ 'location.state': 1 });
templeSchema.index({ isActive: 1 });
templeSchema.index({ rating: -1 });

module.exports = mongoose.model('Temple', templeSchema);
