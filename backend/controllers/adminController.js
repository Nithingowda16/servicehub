const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Category = require('../models/Category');

// @desc    Get Admin Dashboard Stats & Real Database Analytics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'CUSTOMER' });
    const totalProviders = await User.countDocuments({ role: 'PROVIDER' });
    const totalServices = await Service.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const pendingBookings = await Booking.countDocuments({ status: 'PENDING' });
    const acceptedBookings = await Booking.countDocuments({ status: 'ACCEPTED' });
    const inProgressBookings = await Booking.countDocuments({ status: 'IN_PROGRESS' });
    const completedBookings = await Booking.countDocuments({ status: 'COMPLETED' });
    const cancelledBookings = await Booking.countDocuments({ status: 'CANCELLED' });

    // Calculate total revenue from completed bookings
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: null, totalRevenue: { $sum: '$priceAtBooking' } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Booking status distribution breakdown for charts
    const statusDistribution = [
      { name: 'Pending', value: pendingBookings },
      { name: 'Accepted', value: acceptedBookings },
      { name: 'In Progress', value: inProgressBookings },
      { name: 'Completed', value: completedBookings },
      { name: 'Cancelled', value: cancelledBookings },
    ];

    // Popular categories aggregate query
    const categoryStats = await Service.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      { $unwind: '$categoryInfo' },
      {
        $project: {
          name: '$categoryInfo.name',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);

    // Monthly revenue and booking trends aggregate query
    const monthlyStats = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          bookings: { $sum: 1 },
          revenue: {
            $sum: {
              $cond: [{ $eq: ['$status', 'COMPLETED'] }, '$priceAtBooking', 0],
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrends = monthlyStats.map((item) => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      bookings: item.bookings,
      revenue: item.revenue,
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalProviders,
        totalServices,
        totalBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue,
      },
      charts: {
        statusDistribution,
        categoryStats,
        monthlyTrends,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search & role filter
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    let query = {};

    if (role && role !== 'ALL') {
      query.role = role;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [{ name: searchRegex }, { email: searchRegex }, { phone: searchRegex }];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status (Activate / Deactivate)
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (Admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'ADMIN') {
      return res.status(400).json({ success: false, message: 'Cannot deactivate admin accounts' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all providers for admin management
// @route   GET /api/admin/providers
// @access  Private (Admin)
const getAllProviders = async (req, res, next) => {
  try {
    const { search } = req.query;

    const providers = await ProviderProfile.find()
      .populate('user', 'name email phone avatar isActive createdAt')
      .sort({ createdAt: -1 });

    let filtered = providers;
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filtered = providers.filter((p) => {
        return (
          (p.user && (searchRegex.test(p.user.name) || searchRegex.test(p.user.email))) ||
          searchRegex.test(p.businessName) ||
          searchRegex.test(p.location)
        );
      });
    }

    res.status(200).json({ success: true, count: filtered.length, data: filtered });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle provider verification status
// @route   PUT /api/admin/providers/:id/verify
// @access  Private (Admin)
const toggleProviderVerification = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findById(req.params.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    profile.isVerified = !profile.isVerified;
    await profile.save();

    res.status(200).json({
      success: true,
      message: `Provider ${profile.isVerified ? 'verified' : 'unverified'} successfully`,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all services for admin moderation
// @route   GET /api/admin/services
// @access  Private (Admin)
const getAllServices = async (req, res, next) => {
  try {
    const services = await Service.find()
      .populate('category', 'name icon')
      .populate('provider', 'name email phone avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle service active status
// @route   PUT /api/admin/services/:id/toggle-status
// @access  Private (Admin)
const toggleServiceStatus = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    service.isActive = !service.isActive;
    await service.save();

    res.status(200).json({
      success: true,
      message: `Service ${service.isActive ? 'activated' : 'deactivated'} successfully`,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings for admin oversight
// @route   GET /api/admin/bookings
// @access  Private (Admin)
const getAllBookings = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = {};

    if (status && status !== 'ALL') {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('service', 'title price category')
      .populate('customer', 'name email phone')
      .populate('provider', 'name email phone')
      .sort({ createdAt: -1 });

    let filtered = bookings;
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filtered = bookings.filter(
        (b) =>
          (b.customer && searchRegex.test(b.customer.name)) ||
          (b.provider && searchRegex.test(b.provider.name)) ||
          (b.service && searchRegex.test(b.service.title)) ||
          searchRegex.test(b.bookingDate)
      );
    }

    res.status(200).json({ success: true, count: filtered.length, data: filtered });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllProviders,
  toggleProviderVerification,
  getAllServices,
  toggleServiceStatus,
  getAllBookings,
};
