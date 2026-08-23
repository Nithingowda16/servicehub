const Availability = require('../models/Availability');

// @desc    Get provider availability schedule
// @route   GET /api/availability/:providerId
// @access  Public
const getProviderAvailability = async (req, res, next) => {
  try {
    let availability = await Availability.findOne({ provider: req.params.providerId });

    if (!availability) {
      // Default schedule if not set yet
      const defaultDays = [
        { dayOfWeek: 0, dayName: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 1, dayName: 'Monday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 2, dayName: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 3, dayName: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 4, dayName: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 5, dayName: 'Friday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
        { dayOfWeek: 6, dayName: 'Saturday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
      ];
      availability = { provider: req.params.providerId, weeklySchedule: defaultDays };
    }

    res.status(200).json({ success: true, data: availability });
  } catch (error) {
    next(error);
  }
};

// @desc    Set/Update provider availability schedule
// @route   PUT /api/availability
// @access  Private (Provider)
const setMyAvailability = async (req, res, next) => {
  try {
    const { weeklySchedule } = req.body;

    if (!weeklySchedule || !Array.isArray(weeklySchedule)) {
      return res.status(400).json({ success: false, message: 'Weekly schedule array is required' });
    }

    let availability = await Availability.findOne({ provider: req.user._id });

    if (!availability) {
      availability = new Availability({
        provider: req.user._id,
        weeklySchedule,
      });
    } else {
      availability.weeklySchedule = weeklySchedule;
    }

    await availability.save();

    res.status(200).json({ success: true, message: 'Availability schedule saved', data: availability });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProviderAvailability,
  setMyAvailability,
};
