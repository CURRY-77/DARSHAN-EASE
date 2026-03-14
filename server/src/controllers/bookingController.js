/**
 * Booking Controller
 * Handles create, view, and cancel bookings with real-time seat updates
 */

const Booking = require('../models/Booking');
const DarshanSlot = require('../models/DarshanSlot');
const Temple = require('../models/Temple');

/**
 * @route   POST /api/bookings
 * @desc    Create a new booking and decrement slot availability
 * @access  Private/User
 */
const createBooking = async (req, res, next) => {
  try {
    const { temple, slot, numberOfPersons, specialRequests, contactInfo } = req.body;

    // Verify temple and slot exist
    const [templeDoc, slotDoc] = await Promise.all([
      Temple.findById(temple),
      DarshanSlot.findById(slot),
    ]);

    if (!templeDoc) return res.status(404).json({ success: false, message: 'Temple not found' });
    if (!slotDoc) return res.status(404).json({ success: false, message: 'Slot not found' });

    // Check slot belongs to the temple
    if (slotDoc.temple.toString() !== temple) {
      return res.status(400).json({ success: false, message: 'Slot does not belong to this temple' });
    }

    // Check slot availability
    if (slotDoc.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'This slot has been cancelled' });
    }
    if (slotDoc.availableSeats < numberOfPersons) {
      return res.status(400).json({
        success: false,
        message: `Only ${slotDoc.availableSeats} seat(s) available in this slot`,
      });
    }

    const totalAmount = slotDoc.price * numberOfPersons;

    const booking = await Booking.create({
      user: req.user._id,
      temple,
      slot,
      numberOfPersons,
      poojaType: slotDoc.poojaType,
      totalAmount,
      visitDate: slotDoc.date,
      visitTime: slotDoc.startTime,
      specialRequests,
      contactInfo,
    });

    // Atomically decrement available seats
    await DarshanSlot.findByIdAndUpdate(slot, {
      $inc: { availableSeats: -numberOfPersons },
      $set: {
        status: (slotDoc.availableSeats - numberOfPersons) <= 0 ? 'FULL' : 'ACTIVE',
      },
    });

    await booking.populate([
      { path: 'temple', select: 'name location deity images' },
      { path: 'slot', select: 'date startTime endTime poojaType price' },
    ]);

    res.status(201).json({
      success: true,
      message: '🙏 Booking confirmed! Your darshan is scheduled.',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/bookings/my
 * @desc    Get current user's bookings
 * @access  Private
 */
const getMyBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { user: req.user._id };
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('temple', 'name location.city deity images')
        .populate('slot', 'date startTime endTime poojaType price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/bookings
 * @desc    Get all bookings (Admin/Organizer)
 * @access  Private/Admin/Organizer
 */
const getAllBookings = async (req, res, next) => {
  try {
    const { temple, status, date, page = 1, limit = 10 } = req.query;
    const query = {};

    if (temple) query.temple = temple;
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      query.visitDate = {
        $gte: new Date(d.setHours(0, 0, 0, 0)),
        $lte: new Date(d.setHours(23, 59, 59, 999)),
      };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('user', 'name email phone')
        .populate('temple', 'name location.city')
        .populate('slot', 'date startTime endTime poojaType')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/bookings/:id
 * @desc    Get a single booking by ID
 * @access  Private
 */
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('temple', 'name location deity images dressCode')
      .populate('slot', 'date startTime endTime poojaType price');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure user can only see their own bookings (unless admin)
    if (
      booking.user._id.toString() !== req.user._id.toString() &&
      !['ADMIN', 'ORGANIZER'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/bookings/:id/cancel
 * @desc    Cancel a booking and restore slot seats
 * @access  Private
 */
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Only the booking owner or admin can cancel
    if (
      booking.user.toString() !== req.user._id.toString() &&
      !['ADMIN', 'ORGANIZER'].includes(req.user.role)
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    if (booking.status === 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed booking' });
    }

    // Update booking status
    booking.status = 'CANCELLED';
    booking.cancellationReason = req.body.reason || 'Cancelled by user';
    booking.cancelledAt = new Date();
    await booking.save();

    // Restore seat availability atomically
    const slot = await DarshanSlot.findById(booking.slot);
    if (slot && slot.status !== 'CANCELLED') {
      await DarshanSlot.findByIdAndUpdate(booking.slot, {
        $inc: { availableSeats: booking.numberOfPersons },
        $set: {
          status: slot.status === 'FULL' ? 'ACTIVE' : slot.status,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Seat(s) have been restored.',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/bookings/stats
 * @desc    Get booking statistics (Admin)
 * @access  Private/Admin
 */
const getBookingStats = async (req, res, next) => {
  try {
    const [total, confirmed, cancelled, completed, revenue] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'CONFIRMED' }),
      Booking.countDocuments({ status: 'CANCELLED' }),
      Booking.countDocuments({ status: 'COMPLETED' }),
      Booking.aggregate([
        { $match: { status: { $in: ['CONFIRMED', 'COMPLETED'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        confirmed,
        cancelled,
        completed,
        totalRevenue: revenue[0]?.total || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  getBookingStats,
};
