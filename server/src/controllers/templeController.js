/**
 * Temple Controller
 * Full CRUD for temple management
 */

const Temple = require('../models/Temple');
const DarshanSlot = require('../models/DarshanSlot');
const Booking = require('../models/Booking');

/**
 * @route   GET /api/temples
 * @desc    Get all temples with filtering, search, and pagination
 * @access  Public
 */
const getAllTemples = async (req, res, next) => {
  try {
    const { page = 1, limit = 9, search, city, state, deity, sort = '-createdAt' } = req.query;

    const query = { isActive: true };

    // Text search across name, description, deity
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { deity: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } },
      ];
    }
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (state) query['location.state'] = { $regex: state, $options: 'i' };
    if (deity) query.deity = { $regex: deity, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [temples, total] = await Promise.all([
      Temple.find(query)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Temple.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: temples,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/temples/featured
 * @desc    Get top-rated featured temples (Home page)
 * @access  Public
 */
const getFeaturedTemples = async (req, res, next) => {
  try {
    const temples = await Temple.find({ isActive: true })
      .sort({ rating: -1 })
      .limit(6);

    res.status(200).json({ success: true, data: temples });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/temples/:id
 * @desc    Get single temple by ID with its active slots
 * @access  Public
 */
const getTempleById = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id).populate('createdBy', 'name email');

    if (!temple || !temple.isActive) {
      return res.status(404).json({ success: false, message: 'Temple not found' });
    }

    // Fetch upcoming slots for this temple
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const slots = await DarshanSlot.find({
      temple: req.params.id,
      date: { $gte: today },
      status: { $in: ['ACTIVE', 'FULL'] },
    }).sort({ date: 1, startTime: 1 }).limit(30);

    res.status(200).json({
      success: true,
      data: { ...temple.toObject(), slots },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/temples
 * @desc    Create a new temple
 * @access  Private/Admin/Organizer
 */
const createTemple = async (req, res, next) => {
  try {
    const temple = await Temple.create({
      ...req.body,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Temple created successfully',
      data: temple,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/temples/:id
 * @desc    Update temple details
 * @access  Private/Admin/Organizer
 */
const updateTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);

    if (!temple) {
      return res.status(404).json({ success: false, message: 'Temple not found' });
    }

    // Organizers can only edit their own temples
    if (req.user.role === 'ORGANIZER' && temple.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this temple' });
    }

    const updated = await Temple.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Temple updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/temples/:id
 * @desc    Soft-delete (deactivate) a temple
 * @access  Private/Admin
 */
const deleteTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!temple) {
      return res.status(404).json({ success: false, message: 'Temple not found' });
    }

    res.status(200).json({ success: true, message: 'Temple deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/temples/stats
 * @desc    Get temple statistics (Admin only)
 * @access  Private/Admin
 */
const getTempleStats = async (req, res, next) => {
  try {
    const total = await Temple.countDocuments({ isActive: true });
    const byState = await Temple.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$location.state', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({ success: true, data: { total, byState } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTemples,
  getFeaturedTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple,
  getTempleStats,
};
