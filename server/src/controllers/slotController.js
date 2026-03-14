/**
 * DarshanSlot Controller
 * Manages time slot CRUD with real-time availability
 */

const DarshanSlot = require('../models/DarshanSlot');
const Temple = require('../models/Temple');

/**
 * @route   GET /api/slots
 * @desc    Get slots with optional filters (temple, date, status)
 * @access  Public
 */
const getAllSlots = async (req, res, next) => {
  try {
    const { temple, date, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (temple) query.temple = temple;
    if (status) query.status = status;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [slots, total] = await Promise.all([
      DarshanSlot.find(query)
        .populate('temple', 'name location.city deity')
        .sort({ date: 1, startTime: 1 })
        .skip(skip)
        .limit(Number(limit)),
      DarshanSlot.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: slots,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/slots/temple/:templeId
 * @desc    Get upcoming slots for a specific temple (grouped by date)
 * @access  Public
 */
const getSlotsByTemple = async (req, res, next) => {
  try {
    const { templeId } = req.params;
    const { fromDate, toDate } = req.query;

    const query = { temple: templeId };

    // Default: show slots for next 30 days
    const from = fromDate ? new Date(fromDate) : new Date();
    from.setHours(0, 0, 0, 0);
    const to = toDate ? new Date(toDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    query.date = { $gte: from, $lte: to };

    const slots = await DarshanSlot.find(query).sort({ date: 1, startTime: 1 });

    // Group slots by date
    const grouped = slots.reduce((acc, slot) => {
      const dateKey = slot.date.toISOString().slice(0, 10);
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(slot);
      return acc;
    }, {});

    res.status(200).json({ success: true, data: slots, grouped });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/slots/:id
 * @desc    Get a single slot by ID
 * @access  Public
 */
const getSlotById = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id).populate('temple', 'name location deity images');

    if (!slot) {
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }

    res.status(200).json({ success: true, data: slot });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/slots
 * @desc    Create a new darshan slot
 * @access  Private/Admin/Organizer
 */
const createSlot = async (req, res, next) => {
  try {
    const { temple, date, startTime, endTime, totalCapacity, poojaType, price, isSpecialDarshan, notes } = req.body;

    // Verify temple exists
    const templeExists = await Temple.findById(temple);
    if (!templeExists) {
      return res.status(404).json({ success: false, message: 'Temple not found' });
    }

    // Check for duplicate slot (same temple, date, startTime, poojaType)
    const existing = await DarshanSlot.findOne({ temple, date: new Date(date), startTime, poojaType });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A slot with the same temple, date, time, and pooja type already exists',
      });
    }

    const slot = await DarshanSlot.create({
      temple,
      date: new Date(date),
      startTime,
      endTime,
      totalCapacity,
      availableSeats: totalCapacity,
      poojaType,
      price,
      isSpecialDarshan: isSpecialDarshan || false,
      notes,
      createdBy: req.user._id,
    });

    await slot.populate('temple', 'name location.city');

    res.status(201).json({
      success: true,
      message: 'Darshan slot created successfully',
      data: slot,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/slots/:id
 * @desc    Update a darshan slot
 * @access  Private/Admin/Organizer
 */
const updateSlot = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }

    // Recalculate availableSeats if totalCapacity changed
    if (req.body.totalCapacity) {
      const bookedCount = slot.totalCapacity - slot.availableSeats;
      req.body.availableSeats = Math.max(0, req.body.totalCapacity - bookedCount);
    }

    const updated = await DarshanSlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('temple', 'name');

    res.status(200).json({
      success: true,
      message: 'Slot updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/slots/:id
 * @desc    Cancel a darshan slot
 * @access  Private/Admin/Organizer
 */
const deleteSlot = async (req, res, next) => {
  try {
    const slot = await DarshanSlot.findByIdAndUpdate(
      req.params.id,
      { status: 'CANCELLED' },
      { new: true }
    );

    if (!slot) {
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }

    res.status(200).json({ success: true, message: 'Slot cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllSlots, getSlotsByTemple, getSlotById, createSlot, updateSlot, deleteSlot };
