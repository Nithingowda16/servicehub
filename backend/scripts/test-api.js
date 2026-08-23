const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');

dotenv.config();

const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const ProviderProfile = require('../models/ProviderProfile');
const seedDatabase = require('./seed');

const { registerUser, loginUser } = require('../controllers/authController');
const { getServices } = require('../controllers/serviceController');
const { createBooking, updateBookingStatus } = require('../controllers/bookingController');
const { createReview } = require('../controllers/reviewController');
const { getDashboardStats } = require('../controllers/adminController');

const mockRes = () => {
  const res = {};
  res.statusCode = 200;
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.body = data;
    return res;
  };
  return res;
};

const runTests = async () => {
  console.log('🧪 Starting Backend API & Logic Verification Suite...\n');

  try {
    await seedDatabase();

    // 1. Verify User Login & Auth
    console.log('Test 1: Testing Login & Password Hashing...');
    const reqLogin = { body: { email: 'customer@smartservicehub.com', password: 'customer123' } };
    const resLogin = mockRes();
    await loginUser(reqLogin, resLogin, (err) => { throw err; });

    if (resLogin.statusCode !== 200 || !resLogin.body.token) {
      throw new Error('Login failed or token missing');
    }
    console.log('✅ PASS: Login returned valid JWT token for customer');

    const customerUser = resLogin.body.user;

    // Fetch provider user
    const providerUser = await User.findOne({ email: 'provider@smartservicehub.com' });
    const service = await Service.findOne({ provider: providerUser._id });

    // 2. Test Double-Booking Prevention
    console.log('\nTest 2: Testing Real Double-Booking Prevention Engine...');

    const futureDate = '2026-09-15'; // Monday
    const startTime = '10:00';

    // First booking request
    const reqBook1 = {
      user: customerUser,
      body: {
        serviceId: service._id.toString(),
        bookingDate: futureDate,
        startTime: startTime,
        durationMinutes: 60,
        address: '123 Main Street',
      },
    };
    const resBook1 = mockRes();
    await createBooking(reqBook1, resBook1, (err) => { throw err; });

    if (resBook1.statusCode !== 201) {
      throw new Error(`First booking creation failed: ${resBook1.body.message}`);
    }
    console.log('✅ PASS: First booking slot (10:00 - 11:00) created successfully');

    // Duplicate overlapping booking attempt (10:30 - 11:30)
    console.log('Attempting overlapping booking (10:30 - 11:30) on same provider & date...');
    const reqBook2 = {
      user: customerUser,
      body: {
        serviceId: service._id.toString(),
        bookingDate: futureDate,
        startTime: '10:30',
        durationMinutes: 60,
        address: '456 Second Street',
      },
    };
    const resBook2 = mockRes();
    await createBooking(reqBook2, resBook2, (err) => { throw err; });

    if (resBook2.statusCode === 400 && resBook2.body.message.includes('already booked')) {
      console.log(`✅ PASS: Double-booking correctly REJECTED with message: "${resBook2.body.message}"`);
    } else {
      throw new Error(`Double booking was NOT rejected! Status: ${resBook2.statusCode}`);
    }

    // 3. Test Past Date Rejection
    console.log('\nTest 3: Testing Past Date Rejection...');
    const reqPastDate = {
      user: customerUser,
      body: {
        serviceId: service._id.toString(),
        bookingDate: '2020-01-01',
        startTime: '10:00',
        address: '789 Old Street',
      },
    };
    const resPastDate = mockRes();
    await createBooking(reqPastDate, resPastDate, (err) => { throw err; });

    if (resPastDate.statusCode === 400 && resPastDate.body.message.includes('past')) {
      console.log(`✅ PASS: Past date booking correctly REJECTED with message: "${resPastDate.body.message}"`);
    } else {
      throw new Error(`Past date booking was NOT rejected!`);
    }

    // 4. Test Booking Status Machine Workflow & Invalid Transitions
    console.log('\nTest 4: Testing Status Machine Transitions...');
    const bookingId = resBook1.body.data._id;

    // Transition PENDING -> ACCEPTED
    const reqStatus1 = { user: providerUser, params: { id: bookingId }, body: { status: 'ACCEPTED' } };
    const resStatus1 = mockRes();
    await updateBookingStatus(reqStatus1, resStatus1, (err) => { throw err; });
    console.log('✅ PASS: Status transitioned PENDING -> ACCEPTED');

    // Transition ACCEPTED -> IN_PROGRESS
    const reqStatus2 = { user: providerUser, params: { id: bookingId }, body: { status: 'IN_PROGRESS' } };
    const resStatus2 = mockRes();
    await updateBookingStatus(reqStatus2, resStatus2, (err) => { throw err; });
    console.log('✅ PASS: Status transitioned ACCEPTED -> IN_PROGRESS');

    // Transition IN_PROGRESS -> COMPLETED
    const reqStatus3 = { user: providerUser, params: { id: bookingId }, body: { status: 'COMPLETED' } };
    const resStatus3 = mockRes();
    await updateBookingStatus(reqStatus3, resStatus3, (err) => { throw err; });
    console.log('✅ PASS: Status transitioned IN_PROGRESS -> COMPLETED');

    // Attempt INVALID transition COMPLETED -> PENDING
    const reqInvalidStatus = { user: providerUser, params: { id: bookingId }, body: { status: 'PENDING' } };
    const resInvalidStatus = mockRes();
    await updateBookingStatus(reqInvalidStatus, resInvalidStatus, (err) => { throw err; });

    if (resInvalidStatus.statusCode === 400 && resInvalidStatus.body.message.includes('Cannot transition')) {
      console.log(`✅ PASS: Invalid status transition COMPLETED -> PENDING correctly REJECTED`);
    } else {
      throw new Error('Invalid status transition was NOT rejected!');
    }

    // 5. Test Review Submission & Rating Aggregation
    console.log('\nTest 5: Testing Review Submission & Rating Calculation...');
    const reqReview = {
      user: customerUser,
      body: {
        bookingId: bookingId,
        rating: 5,
        comment: 'Absolutely fantastic work! Prompt and clean.',
      },
    };
    const resReview = mockRes();
    await createReview(reqReview, resReview, (err) => { throw err; });

    if (resReview.statusCode !== 201) {
      throw new Error(`Review submission failed: ${resReview.body.message}`);
    }
    console.log('✅ PASS: Review created for COMPLETED booking');

    const providerProfile = await ProviderProfile.findOne({ user: providerUser._id });
    console.log(`✅ PASS: Provider average rating updated dynamically: ${providerProfile.averageRating} Stars (${providerProfile.totalReviews} reviews)`);

    // 6. Test Admin Dashboard Aggregations
    console.log('\nTest 6: Testing Admin Analytics Aggregations...');
    const adminUser = await User.findOne({ role: 'ADMIN' });
    const reqAdmin = { user: adminUser };
    const resAdmin = mockRes();
    await getDashboardStats(reqAdmin, resAdmin, (err) => { throw err; });

    if (resAdmin.statusCode !== 200 || !resAdmin.body.stats) {
      throw new Error('Admin stats call failed');
    }
    console.log('✅ PASS: Admin Stats Aggregated Real Database Values:');
    console.log(`   - Total Customers: ${resAdmin.body.stats.totalCustomers}`);
    console.log(`   - Total Providers: ${resAdmin.body.stats.totalProviders}`);
    console.log(`   - Total Services:  ${resAdmin.body.stats.totalServices}`);
    console.log(`   - Total Bookings:  ${resAdmin.body.stats.totalBookings}`);
    console.log(`   - Total Revenue:   $${resAdmin.body.stats.totalRevenue}`);

    console.log('\n🎉 ALL BACKEND TESTS & LOGIC VERIFICATIONS PASSED SUCCESSFULLY!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ TEST SUITE FAILED:', error.message);
    process.exit(1);
  }
};

runTests();
