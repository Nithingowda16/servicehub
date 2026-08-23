const Service = require('../models/Service');
const Category = require('../models/Category');
const ProviderProfile = require('../models/ProviderProfile');
const User = require('../models/User');

// @desc    Get services with Search, Filtering, and Pagination
// @route   GET /api/services
// @access  Public
const getServices = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const startIndex = (page - 1) * limit;

    const { search, category, minPrice, maxPrice, rating, location, providerId } = req.query;

    let query = { isActive: true };

    if (providerId) {
      query.provider = providerId;
    }

    if (category) {
      query.category = category;
    }

    if (location && location !== 'All') {
      query.location = { $regex: location, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let searchFilter = [];
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      searchFilter.push({ title: searchRegex });
      searchFilter.push({ description: searchRegex });

      // Find matching categories by name
      const matchingCats = await Category.find({ name: searchRegex }).select('_id');
      if (matchingCats.length > 0) {
        searchFilter.push({ category: { $in: matchingCats.map((c) => c._id) } });
      }

      // Find matching providers by business name or user name
      const matchingProviders = await ProviderProfile.find({
        $or: [{ businessName: searchRegex }, { specialization: searchRegex }],
      }).select('user');
      if (matchingProviders.length > 0) {
        searchFilter.push({ provider: { $in: matchingProviders.map((p) => p.user) } });
      }

      query.$or = searchFilter;
    }

    const total = await Service.countDocuments(query);

    let servicesQuery = Service.find(query)
      .populate('category', 'name icon image slug')
      .populate('provider', 'name email phone avatar')
      .skip(startIndex)
      .limit(limit)
      .sort({ createdAt: -1 });

    const services = await servicesQuery;

    // Attach provider profile info to each service result
    const serviceIdsWithProfile = await Promise.all(
      services.map(async (srv) => {
        const srvObj = srv.toObject();
        if (srv.provider) {
          const profile = await ProviderProfile.findOne({ user: srv.provider._id });
          srvObj.providerProfile = profile;
        }
        return srvObj;
      })
    );

    // Optional post-filter by provider average rating
    let filteredResults = serviceIdsWithProfile;
    if (rating) {
      const minRating = Number(rating);
      filteredResults = serviceIdsWithProfile.filter(
        (s) => s.providerProfile && s.providerProfile.averageRating >= minRating
      );
    }

    res.status(200).json({
      success: true,
      count: filteredResults.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: filteredResults,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('category', 'name icon image description')
      .populate('provider', 'name email phone avatar');

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const serviceObj = service.toObject();
    if (service.provider) {
      const profile = await ProviderProfile.findOne({ user: service.provider._id });
      serviceObj.providerProfile = profile;
    }

    res.status(200).json({ success: true, data: serviceObj });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private (Provider)
const createService = async (req, res, next) => {
  try {
    const { category, title, description, price, durationMinutes, images, location } = req.body;

    if (!category || !title || !description || price === undefined) {
      return res.status(400).json({ success: false, message: 'Category, title, description, and price are required' });
    }

    const service = await Service.create({
      provider: req.user._id,
      category,
      title,
      description,
      price,
      durationMinutes: durationMinutes || 60,
      images: images && images.length ? images : ['https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=800'],
      location: location || 'Citywide',
    });

    res.status(201).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Provider or Admin)
const updateService = async (req, res, next) => {
  try {
    let service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Authorization check
    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this service' });
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete/Deactivate service
// @route   DELETE /api/services/:id
// @access  Private (Provider or Admin)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this service' });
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

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
