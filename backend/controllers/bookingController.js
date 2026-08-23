const Booking = require('../models/Booking');
const Service = require('../models/Service');
const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const Availability = require('../models/Availability');
const Notification = require('../models/Notification');

// Utility to parse time string "HH:mm" to minutes from midnight
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// @desc    Create new booking with real double-booking prevention engine
// @route   POST /api/bookings
// @access  Private (Customer)
const createBooking = async (req, res, next) => {
  try {
    const { serviceId, bookingDate, startTime, durationMinutes, address, notes } = req.body;

    if (!serviceId || !bookingDate || !startTime || !address) {
      return res.status(400).json({ success: false, message: 'Please provide service, date, start time, and address' });
    }

    // 1. Service verification
    const service = await Service.findById(serviceId).populate('provider', 'name email phone isActive');
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (!service.isActive) {
      return res.status(400).json({ success: false, message: 'This service is currently unavailable' });
    }

    // 2. Provider verification
    const providerUser = service.provider;
    if (!providerUser || !providerUser.isActive) {
      return res.status(400).json({ success: false, message: 'Service provider is unavailable' });
    }

    const providerProfile = await ProviderProfile.findOne({ user: providerUser._id });
    if (!providerProfile || !providerProfile.isVerified) {
      return res.status(400).json({ success: false, message: 'Service provider is not currently verified' });
    }

    // 3. Date validation (Not in the past)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const requestDate = new Date(bookingDate);
    requestDate.setHours(0, 0, 0, 0);

    if (requestDate < today) {
      return res.status(400).json({ success: false, message: 'Booking date cannot be in the past' });
    }

    // Calculate end time based on service duration (default to service.durationMinutes or 60)
    const duration = durationMinutes || service.durationMinutes || 60;
    const startMins = timeToMinutes(startTime);
    const endMins = startMins + duration;

    const endHours = Math.floor(endMins / 60);
    const endMinsRem = endMins % 60;
    const endTime = `${String(endHours).padStart(2, '0')}:${String(endMinsRem).padStart(2, '0')}`;

    // 4. Provider Availability Day & Schedule verification
    // Note: getDay() returns 0 for Sunday ... 6 for Saturday
    const dayOfWeek = requestDate.getDay();
    const availability = await Availability.findOne({ provider: providerUser._id });

    if (availability && availability.weeklySchedule && availability.weeklySchedule.length) {
      const dayConfig = availability.weeklySchedule.find((d) => d.dayOfWeek === dayOfWeek);
      if (dayConfig) {
        if (!dayConfig.isAvailable) {
          return res.status(400).json({
            success: false,
            message: `Provider is not available on ${dayConfig.dayName}s`,
          });
        }

        const workStartMins = timeToMinutes(dayConfig.startTime);
        const workEndMins = timeToMinutes(dayConfig.endTime);

        if (startMins < workStartMins || endMins > workEndMins) {
          return res.status(400).json({
            success: false,
            message: `Selected slot (${startTime} - ${endTime}) is outside provider working hours (${dayConfig.startTime} - ${dayConfig.endTime})`,
          });
        }
      }
    }

    // 5. Double Booking Conflict Check in Database
    const existingBookings = await Booking.find({
      provider: providerUser._id,
      bookingDate: bookingDate,
      status: { $in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'] },
    });

    for (const existing of existingBookings) {
      const existStartMins = timeToMinutes(existing.startTime);
      const existEndMins = timeToMinutes(existing.endTime);

      // Overlap formula: (startA < endB) && (endA > startB)
      if (startMins < existEndMins && endMins > existStartMins) {
        return res.status(400).json({
          success: false,
          message: `Slot ${startTime} - ${endTime} is already booked for this provider on ${bookingDate}`,
        });
      }
    }

    // 6. Lock Price Snapshot
    const priceAtBooking = service.price;

    // 7. Save Booking
    const booking = await Booking.create({
      customer: req.user._id,
      provider: providerUser._id,
      service: service._id,
      bookingDate,
      startTime,
      endTime,
      priceAtBooking,
      status: 'PENDING',
      address,
      notes: notes || '',
    });

    // 8. Create Provider Notification
    await Notification.create({
      user: providerUser._id,
      booking: booking._id,
      title: 'New Booking Request',
      message: `You received a new booking request for "${service.title}" on ${bookingDate} at ${startTime}.`,
      type: 'BOOKING_REQUEST',
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('service', 'title category price durationMinutes')
      .populate('provider', 'name email phone avatar')
      .populate('customer', 'name email phone avatar');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user bookings (filtered by role and status)
// @route   GET /api/bookings
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = {};

    if (req.user.role === 'CUSTOMER') {
      query.customer = req.user._id;
    } else if (req.user.role === 'PROVIDER') {
      query.provider = req.user._id;
    }

    if (status && status !== 'ALL') {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('service', 'title price durationMinutes images category')
      .populate('customer', 'name email phone avatar')
      .populate('provider', 'name email phone avatar')
      .sort({ createdAt: -1 });

    // Attach provider profile to response
    const bookingsWithProfiles = await Promise.all(
      bookings.map(async (b) => {
        const bObj = b.toObject();
        if (b.provider) {
          const profile = await ProviderProfile.findOne({ user: b.provider._id });
          bObj.providerProfile = profile;
        }
        return bObj;
      })
    );

    res.status(200).json({ success: true, count: bookingsWithProfiles.length, data: bookingsWithProfiles });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking details by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service')
      .populate('customer', 'name email phone avatar')
      .populate('provider', 'name email phone avatar');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify ownership
    if (
      req.user.role !== 'ADMIN' &&
      booking.customer._id.toString() !== req.user._id.toString() &&
      booking.provider._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking' });
    }

    const bookingObj = booking.toObject();
    if (booking.provider) {
      const profile = await ProviderProfile.findOne({ user: booking.provider._id });
      bookingObj.providerProfile = profile;
    }

    res.status(200).json({ success: true, data: bookingObj });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (State Machine Workflow)
// @route   PUT /api/bookings/:id/status
// @access  Private (Provider or Admin)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id).populate('service', 'title');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify authorization
    if (req.user.role !== 'ADMIN' && booking.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this booking' });
    }

    const validStatuses = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    // Strict State Machine Transition Logic
    const currentStatus = booking.status;

    const allowedTransitions = {
      PENDING: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
      ACCEPTED: ['IN_PROGRESS', 'CANCELLED'],
      IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [], // Terminal state
      REJECTED: [], // Terminal state
      CANCELLED: [], // Terminal state
    };

    if (!allowedTransitions[currentStatus].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition booking status from ${currentStatus} to ${status}`,
      });
    }

    booking.status = status;
    if (status === 'COMPLETED') {
      booking.paymentStatus = 'PAID';
    }
    await booking.save();

    // Create Notification for Customer
    let notifTitle = 'Booking Status Updated';
    let notifType = 'SYSTEM';

    if (status === 'ACCEPTED') {
      notifTitle = 'Booking Accepted';
      notifType = 'BOOKING_ACCEPTED';
    } else if (status === 'REJECTED') {
      notifTitle = 'Booking Declined';
      notifType = 'BOOKING_REJECTED';
    } else if (status === 'IN_PROGRESS') {
      notifTitle = 'Service In Progress';
      notifType = 'BOOKING_IN_PROGRESS';
    } else if (status === 'COMPLETED') {
      notifTitle = 'Service Completed';
      notifType = 'BOOKING_COMPLETED';
    }

    await Notification.create({
      user: booking.customer,
      booking: booking._id,
      title: notifTitle,
      message: `Your booking for "${booking.service ? booking.service.title : 'Service'}" on ${booking.bookingDate} has been updated to ${status}.`,
      type: notifType,
    });

    res.status(200).json({ success: true, message: `Booking status updated to ${status}`, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking (Customer or Provider)
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate('service', 'title');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify ownership
    const isCustomer = booking.customer.toString() === req.user._id.toString();
    const isProvider = booking.provider.toString() === req.user._id.toString();

    if (!isCustomer && !isProvider && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    // Only allow cancellation if status is PENDING or ACCEPTED
    if (!['PENDING', 'ACCEPTED'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a booking that is currently ${booking.status}`,
      });
    }

    booking.status = 'CANCELLED';
    booking.cancellationReason = reason || 'Cancelled by user';
    await booking.save();

    // Notify the counterparty
    const notifyRecipient = isCustomer ? booking.provider : booking.customer;
    const cancellerName = req.user.name;

    await Notification.create({
      user: notifyRecipient,
      booking: booking._id,
      title: 'Booking Cancelled',
      message: `Booking for "${booking.service ? booking.service.title : 'Service'}" was cancelled by ${cancellerName}.`,
      type: 'BOOKING_CANCELLED',
    });

    res.status(200).json({ success: true, message: 'Booking cancelled successfully', data: booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
};
