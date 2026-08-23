const ProviderProfile = require('../models/ProviderProfile');
const User = require('../models/User');
const Service = require('../models/Service');
const Availability = require('../models/Availability');
const Review = require('../models/Review');

// @desc    Get all providers
// @route   GET /api/providers
// @access  Public
const getProviders = async (req, res, next) => {
  try {
    const providers = await ProviderProfile.find({ isVerified: true })
      .populate('user', 'name email phone avatar isActive')
      .sort({ averageRating: -1 });

    const activeProviders = providers.filter((p) => p.user && p.user.isActive);

    res.status(200).json({ success: true, count: activeProviders.length, data: activeProviders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get provider profile by provider user ID
// @route   GET /api/providers/:id
// @access  Public
const getProviderById = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.params.id }).populate(
      'user',
      'name email phone avatar createdAt'
    );

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    const services = await Service.find({ provider: req.params.id, isActive: true }).populate('category', 'name icon');
    const availability = await Availability.findOne({ provider: req.params.id });
    const reviews = await Review.find({ provider: req.params.id })
      .populate('customer', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        profile,
        services,
        availability: availability ? availability.weeklySchedule : [],
        reviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current provider's profile
// @route   PUT /api/providers/profile
// @access  Private (Provider)
const updateProviderProfile = async (req, res, next) => {
  try {
    let profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = new ProviderProfile({ user: req.user._id, businessName: req.user.name });
    }

    const { businessName, location, description, experienceYears, specialization, serviceArea, profileImage } = req.body;

    if (businessName) profile.businessName = businessName;
    if (location) profile.location = location;
    if (description !== undefined) profile.description = description;
    if (experienceYears) profile.experienceYears = experienceYears;
    if (specialization) profile.specialization = specialization;
    if (serviceArea) profile.serviceArea = serviceArea;
    if (profileImage) profile.profileImage = profileImage;

    await profile.save();

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProviders,
  getProviderById,
  updateProviderProfile,
};
