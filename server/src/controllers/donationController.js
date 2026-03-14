/**
 * Donation Controller
 * Handles donation creation, listing, and statistics
 */

const Donation = require('../models/Donation');
const Temple = require('../models/Temple');

/**
 * @route   POST /api/donations
 * @desc    Create a new donation
 * @access  Private
 */
const createDonation = async (req, res, next) => {
  try {
    const { temple, amount, donationType, message, isAnonymous, contactInfo } = req.body;

    const templeDoc = await Temple.findById(temple);
    if (!templeDoc) {
      return res.status(404).json({ success: false, message: 'Temple not found' });
    }

    const donation = await Donation.create({
      user: req.user._id,
      temple,
      amount,
      donationType: donationType || 'GENERAL',
      message,
      isAnonymous: isAnonymous || false,
      contactInfo: contactInfo || {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone || '',
      },
    });

    await donation.populate([
      { path: 'temple', select: 'name location.city deity' },
      { path: 'user', select: 'name email' },
    ]);

    res.status(201).json({
      success: true,
      message: `🙏 Thank you for your generous donation of ₹${amount} to ${templeDoc.name}!`,
      data: donation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/donations/my
 * @desc    Get the current user's donation history
 * @access  Private
 */
const getMyDonations = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [donations, total] = await Promise.all([
      Donation.find({ user: req.user._id })
        .populate('temple', 'name location.city deity images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Donation.countDocuments({ user: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: donations,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/donations
 * @desc    Get all donations (Admin)
 * @access  Private/Admin
 */
const getAllDonations = async (req, res, next) => {
  try {
    const { temple, donationType, page = 1, limit = 20 } = req.query;
    const query = {};

    if (temple) query.temple = temple;
    if (donationType) query.donationType = donationType;

    const skip = (Number(page) - 1) * Number(limit);
    const [donations, total] = await Promise.all([
      Donation.find(query)
        .populate('user', 'name email')
        .populate('temple', 'name location.city')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Donation.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: donations,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/donations/temple/:templeId
 * @desc    Get all donations for a specific temple (public, anonymized)
 * @access  Public
 */
const getDonationsByTemple = async (req, res, next) => {
  try {
    const donations = await Donation.find({
      temple: req.params.templeId,
      paymentStatus: 'SUCCESS',
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    // Anonymize donors who opted in
    const anonymized = donations.map((d) => {
      const obj = d.toObject();
      if (obj.isAnonymous) {
        obj.user = { name: 'Anonymous Devotee' };
        obj.contactInfo = {};
      }
      return obj;
    });

    res.status(200).json({ success: true, data: anonymized });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/donations/stats
 * @desc    Get donation statistics (Admin)
 * @access  Private/Admin
 */
const getDonationStats = async (req, res, next) => {
  try {
    const [totalAmount, totalCount, byType, topTemples] = await Promise.all([
      Donation.aggregate([
        { $match: { paymentStatus: 'SUCCESS' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Donation.countDocuments({ paymentStatus: 'SUCCESS' }),
      Donation.aggregate([
        { $match: { paymentStatus: 'SUCCESS' } },
        { $group: { _id: '$donationType', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Donation.aggregate([
        { $match: { paymentStatus: 'SUCCESS' } },
        { $group: { _id: '$temple', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'temples', localField: '_id', foreignField: '_id', as: 'temple' } },
        { $unwind: '$temple' },
        { $project: { 'temple.name': 1, 'temple._id': 1, total: 1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalAmount: totalAmount[0]?.total || 0,
        totalCount,
        byType,
        topTemples,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDonation,
  getMyDonations,
  getAllDonations,
  getDonationsByTemple,
  getDonationStats,
};
