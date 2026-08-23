const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');

const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const Category = require('../models/Category');
const Service = require('../models/Service');
const Availability = require('../models/Availability');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

dotenv.config();

const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

const categoriesData = [
  {
    name: 'Home Cleaning',
    description: 'Professional deep home cleaning, sanitization, and maid services.',
    icon: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Plumbing',
    description: 'Expert pipe repair, leak fixing, tap installation, and drainage solutions.',
    icon: 'Wrench',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Electrical Services',
    description: 'Wiring, fixture installation, fuse repair, and appliance troubleshooting.',
    icon: 'Zap',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'AC Repair & Service',
    description: 'Air conditioner servicing, gas refilling, filter cleaning, and breakdown repair.',
    icon: 'Wind',
    image: 'https://images.unsplash.com/photo-1631545806062-07a70a8d4611?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Appliance Repair',
    description: 'Washing machine, refrigerator, microwave, and TV repair experts.',
    icon: 'Tv',
    image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Carpentry',
    description: 'Custom furniture repair, door lock installation, and woodwork fitting.',
    icon: 'Hammer',
    image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Painting',
    description: 'Interior & exterior wall painting, waterproof coating, and texture designs.',
    icon: 'Paintbrush',
    image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Pest Control',
    description: 'Eco-friendly termite, bed bug, cockroach, and mosquito pest management.',
    icon: 'Bug',
    image: 'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Gardening & Landscaping',
    description: 'Lawn mowing, plant pruning, garden maintenance, and landscaping layout.',
    icon: 'Trees',
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Computer & Tech Support',
    description: 'Laptop repair, virus removal, Wi-Fi setup, and hardware upgrade services.',
    icon: 'Monitor',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&q=80&w=600',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('[Seed] Clearing existing database collections...');

    await User.deleteMany({});
    await ProviderProfile.deleteMany({});
    await Category.deleteMany({});
    await Service.deleteMany({});
    await Availability.deleteMany({});
    await Booking.deleteMany({});
    await Review.deleteMany({});
    await Notification.deleteMany({});

    console.log('[Seed] Inserting Categories...');
    const createdCategories = await Category.insertMany(categoriesData);

    const catMap = {};
    createdCategories.forEach((cat) => {
      catMap[cat.name] = cat._id;
    });

    console.log('[Seed] Creating Users (Admin, Customers, Providers)...');

    // 1. Admin Account
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@smartservicehub.com',
      password: 'admin123',
      phone: '+1 800 555 0100',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    });

    // 2. Main Demo Customer
    const demoCustomer = await User.create({
      name: 'Alex Morgan',
      email: 'customer@smartservicehub.com',
      password: 'customer123',
      phone: '+1 555 234 5678',
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=300',
    });

    // Additional 9 Customers
    const customerNames = [
      'Sarah Jenkins',
      'David Miller',
      'Emily Watson',
      'Michael Brown',
      'Jessica Taylor',
      'Robert Davis',
      'Amanda Wilson',
      'Christopher Anderson',
      'Olivia Martinez',
    ];

    const customerUsers = [demoCustomer];
    for (let i = 0; i < customerNames.length; i++) {
      const u = await User.create({
        name: customerNames[i],
        email: `customer${i + 2}@smartservicehub.com`,
        password: 'customer123',
        phone: `+1 555 ${100 + i} ${200 + i}`,
        role: 'CUSTOMER',
        avatar: `https://images.unsplash.com/photo-${1500000000000 + i * 10000}?auto=format&fit=crop&q=80&w=300`,
      });
      customerUsers.push(u);
    }

    // 3. Main Demo Provider
    const demoProviderUser = await User.create({
      name: 'Robert Vance',
      email: 'provider@smartservicehub.com',
      password: 'provider123',
      phone: '+1 555 987 6543',
      role: 'PROVIDER',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300',
    });

    const demoProviderProfile = await ProviderProfile.create({
      user: demoProviderUser._id,
      businessName: 'Vance Master Home & Plumbing Services',
      location: 'Metro Downtown',
      description: 'Over 10 years of trusted plumbing, electrical, and AC maintenance excellence.',
      experienceYears: 10,
      specialization: 'Master Plumbing & HVAC',
      serviceArea: 'Downtown & Metro Suburbs',
      isVerified: true,
      averageRating: 4.9,
      totalReviews: 12,
    });

    // Additional 7 Providers
    const providerInfos = [
      {
        name: 'Elena Rostova',
        email: 'elena@cleanmasters.com',
        businessName: 'Sparkle Clean Pro',
        location: 'Westside Heights',
        specialization: 'Deep Cleaning & Sanitization',
        experienceYears: 6,
        rating: 4.8,
      },
      {
        name: 'Marcus Sterling',
        email: 'marcus@powervolt.com',
        businessName: 'Sterling Electrical Solutions',
        location: 'North Bay Area',
        specialization: 'Commercial & Residential Wiring',
        experienceYears: 8,
        rating: 5.0,
      },
      {
        name: 'Carlos Ruiz',
        email: 'carlos@coolfrost.com',
        businessName: 'CoolFrost AC Specialists',
        location: 'South City',
        specialization: 'HVAC & Refrigeration',
        experienceYears: 7,
        rating: 4.7,
      },
      {
        name: 'David Wood',
        email: 'david@artisancarpentry.com',
        businessName: 'Artisan Woodworks',
        location: 'East Suburbs',
        specialization: 'Custom Furniture & Cabinetry',
        experienceYears: 12,
        rating: 4.9,
      },
      {
        name: 'Linda Chang',
        email: 'linda@greenleaf.com',
        businessName: 'GreenLeaf Botanical Gardens',
        location: 'Metro Park District',
        specialization: 'Landscaping & Organic Gardening',
        experienceYears: 5,
        rating: 4.8,
      },
      {
        name: 'James O\'Connor',
        email: 'james@fixtech.com',
        businessName: 'FixTech Computer Solutions',
        location: 'Tech Corridor',
        specialization: 'Hardware & OS Troubleshooting',
        experienceYears: 9,
        rating: 4.9,
      },
      {
        name: 'Samantha Reed',
        email: 'samantha@colorcraft.com',
        businessName: 'ColorCraft Wall Designs',
        location: 'Central Plaza',
        specialization: 'Interior Painting & Stucco',
        experienceYears: 4,
        rating: 4.6,
      },
    ];

    const providerUsers = [demoProviderUser];
    const providerProfiles = [demoProviderProfile];

    for (let i = 0; i < providerInfos.length; i++) {
      const info = providerInfos[i];
      const pUser = await User.create({
        name: info.name,
        email: info.email,
        password: 'provider123',
        phone: `+1 555 800 ${300 + i}`,
        role: 'PROVIDER',
        avatar: `https://images.unsplash.com/photo-${1520000000000 + i * 20000}?auto=format&fit=crop&q=80&w=300`,
      });

      const pProfile = await ProviderProfile.create({
        user: pUser._id,
        businessName: info.businessName,
        location: info.location,
        description: `Top-rated specialist in ${info.specialization} serving ${info.location}.`,
        experienceYears: info.experienceYears,
        specialization: info.specialization,
        serviceArea: `${info.location} + 15 miles`,
        isVerified: true,
        averageRating: info.rating,
        totalReviews: 8 + i * 2,
      });

      providerUsers.push(pUser);
      providerProfiles.push(pProfile);
    }

    // Set Weekly Availability for all Providers (Mon-Sat 08:00 - 19:00)
    console.log('[Seed] Setting Provider Weekly Availability Schedules...');
    for (const pUser of providerUsers) {
      const schedule = [
        { dayOfWeek: 0, dayName: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 1, dayName: 'Monday', isAvailable: true, startTime: '08:00', endTime: '19:00' },
        { dayOfWeek: 2, dayName: 'Tuesday', isAvailable: true, startTime: '08:00', endTime: '19:00' },
        { dayOfWeek: 3, dayName: 'Wednesday', isAvailable: true, startTime: '08:00', endTime: '19:00' },
        { dayOfWeek: 4, dayName: 'Thursday', isAvailable: true, startTime: '08:00', endTime: '19:00' },
        { dayOfWeek: 5, dayName: 'Friday', isAvailable: true, startTime: '08:00', endTime: '19:00' },
        { dayOfWeek: 6, dayName: 'Saturday', isAvailable: true, startTime: '09:00', endTime: '18:00' },
      ];
      await Availability.create({
        provider: pUser._id,
        weeklySchedule: schedule,
      });
    }

    console.log('[Seed] Creating Services...');
    const servicesData = [
      // Vance Services (Demo Provider)
      {
        provider: demoProviderUser._id,
        category: catMap['Plumbing'],
        title: 'Emergency Leak Repair & Drain Unclogging',
        description: 'Complete inspection and repair of pipe bursts, sink clogs, leaking taps, and sewer line backup.',
        price: 85,
        durationMinutes: 90,
        location: 'Metro Downtown',
        images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: demoProviderUser._id,
        category: catMap['AC Repair & Service'],
        title: 'Complete AC Maintenance & Gas Refill',
        description: 'Comprehensive split/window AC coil cleaning, gas level pressure check, filter wash, and thermostat calibration.',
        price: 120,
        durationMinutes: 120,
        location: 'Metro Downtown',
        images: ['https://images.unsplash.com/photo-1631545806062-07a70a8d4611?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: demoProviderUser._id,
        category: catMap['Electrical Services'],
        title: 'Home Circuit & Circuit Breaker Repair',
        description: 'Troubleshooting electrical trips, short circuits, switchboard updates, and safety earthing.',
        price: 95,
        durationMinutes: 60,
        location: 'Metro Downtown',
        images: ['https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=800'],
      },

      // Sparkle Clean Pro
      {
        provider: providerUsers[1]._id,
        category: catMap['Home Cleaning'],
        title: 'Full House Deep Cleaning & Sanitization',
        description: 'Includes kitchen degreasing, bathroom descaling, bedroom dusting, vacuuming, and floor mopping.',
        price: 150,
        durationMinutes: 180,
        location: 'Westside Heights',
        images: ['https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[1]._id,
        category: catMap['Home Cleaning'],
        title: 'Sofa & Carpet Steam Cleaning',
        description: 'High-pressure hot steam extraction for fabric sofas, mattresses, and wool carpets.',
        price: 75,
        durationMinutes: 60,
        location: 'Westside Heights',
        images: ['https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=800'],
      },

      // Sterling Electrical
      {
        provider: providerUsers[2]._id,
        category: catMap['Electrical Services'],
        title: 'Smart Home Light & Ceiling Fan Installation',
        description: 'Installation of LED chandeliers, smart switches, dimmers, fan fixtures, and decorative lights.',
        price: 70,
        durationMinutes: 60,
        location: 'North Bay Area',
        images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[2]._id,
        category: catMap['Electrical Services'],
        title: 'EV Charger Point Installation',
        description: 'Level 2 EV charger dedicated line wiring, breaker installation, and safety testing.',
        price: 250,
        durationMinutes: 150,
        location: 'North Bay Area',
        images: ['https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800'],
      },

      // CoolFrost AC
      {
        provider: providerUsers[3]._id,
        category: catMap['AC Repair & Service'],
        title: 'Central HVAC System Tune-Up',
        description: 'Complete duct inspection, blower motor oiling, condenser coil wash, and air filter replacement.',
        price: 180,
        durationMinutes: 120,
        location: 'South City',
        images: ['https://images.unsplash.com/photo-1631545806062-07a70a8d4611?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[3]._id,
        category: catMap['Appliance Repair'],
        title: 'Refrigerator Cooling & Compressor Repair',
        description: 'Fixing ice maker issues, gas leaks, thermostat sensors, and compressor relay replacement.',
        price: 110,
        durationMinutes: 90,
        location: 'South City',
        images: ['https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&q=80&w=800'],
      },

      // Artisan Woodworks
      {
        provider: providerUsers[4]._id,
        category: catMap['Carpentry'],
        title: 'Custom Shelving & Cabinet Door Repair',
        description: 'Hinge realignment, drawer runner replacement, wooden shelf installation, and door lock repair.',
        price: 80,
        durationMinutes: 90,
        location: 'East Suburbs',
        images: ['https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[4]._id,
        category: catMap['Carpentry'],
        title: 'Door Frame & Main Entrance Fitting',
        description: 'Precision door trimming, frame stabilization, deadbolt fitting, and weather stripping.',
        price: 130,
        durationMinutes: 120,
        location: 'East Suburbs',
        images: ['https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=800'],
      },

      // GreenLeaf Gardens
      {
        provider: providerUsers[5]._id,
        category: catMap['Gardening & Landscaping'],
        title: 'Lawn Mowing & Shrub Trimming Service',
        description: 'Professional grass edging, hedge pruning, lawn weed control, and garden leaf cleanup.',
        price: 65,
        durationMinutes: 90,
        location: 'Metro Park District',
        images: ['https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[5]._id,
        category: catMap['Gardening & Landscaping'],
        title: 'Drip Irrigation System Setup',
        description: 'Automated garden watering line installation, timer configuration, and micro-sprinkler setup.',
        price: 190,
        durationMinutes: 180,
        location: 'Metro Park District',
        images: ['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=800'],
      },

      // FixTech Computer
      {
        provider: providerUsers[6]._id,
        category: catMap['Computer & Tech Support'],
        title: 'Laptop Hardware Repair & SSD Upgrade',
        description: 'Screen replacement, keyboard fixing, high-speed NVMe SSD installation, and RAM expansion.',
        price: 90,
        durationMinutes: 90,
        location: 'Tech Corridor',
        images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[6]._id,
        category: catMap['Computer & Tech Support'],
        title: 'Home Mesh Wi-Fi & Network Setup',
        description: 'Eliminating dead zones, configuring mesh routers, NAS storage setup, and firewall security.',
        price: 85,
        durationMinutes: 60,
        location: 'Tech Corridor',
        images: ['https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=800'],
      },

      // ColorCraft Painting
      {
        provider: providerUsers[7]._id,
        category: catMap['Painting'],
        title: 'Accent Wall & Interior Room Painting',
        description: 'Premium low-VOC latex paint application, wall putty patching, and tape edge perfection.',
        price: 220,
        durationMinutes: 240,
        location: 'Central Plaza',
        images: ['https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&q=80&w=800'],
      },
      {
        provider: providerUsers[7]._id,
        category: catMap['Pest Control'],
        title: 'Eco-Friendly Termite & Pest Extermination',
        description: 'Odorless chemical barrier treatment for termites, ants, cockroaches, and rodents with 6-month warranty.',
        price: 140,
        durationMinutes: 120,
        location: 'Central Plaza',
        images: ['https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&q=80&w=800'],
      },
    ];

    const createdServices = await Service.insertMany(servicesData);

    console.log('[Seed] Creating Realistic Booking History & Status Machine Records...');

    const statuses = ['COMPLETED', 'COMPLETED', 'ACCEPTED', 'PENDING', 'IN_PROGRESS', 'CANCELLED'];
    const times = ['09:00', '11:00', '14:00', '16:00'];
    const dates = ['2026-08-20', '2026-08-21', '2026-08-22', '2026-08-24', '2026-08-25', '2026-08-26'];

    const createdBookings = [];

    // Create 15 sample bookings
    for (let i = 0; i < 15; i++) {
      const service = createdServices[i % createdServices.length];
      const customer = customerUsers[i % customerUsers.length];
      const status = statuses[i % statuses.length];
      const date = dates[i % dates.length];
      const time = times[i % times.length];

      const startMins = timeToMinutes(time);
      const endMins = startMins + (service.durationMinutes || 60);
      const endH = Math.floor(endMins / 60);
      const endM = endMins % 60;
      const endTime = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;

      const booking = await Booking.create({
        customer: customer._id,
        provider: service.provider,
        service: service._id,
        bookingDate: date,
        startTime: time,
        endTime: endTime,
        priceAtBooking: service.price,
        status: status,
        address: `${101 + i} Innovation Way, Suite ${i + 1}`,
        notes: `Please call 10 minutes prior to arrival.`,
        paymentStatus: status === 'COMPLETED' ? 'PAID' : 'PENDING',
      });

      createdBookings.push(booking);
    }

    console.log('[Seed] Creating Customer Reviews for Completed Bookings...');
    const completedBookings = createdBookings.filter((b) => b.status === 'COMPLETED');

    const sampleComments = [
      'Punctual, super friendly, and fixed the issue in under 30 minutes! Highly recommended.',
      'Outstanding work quality. Cleaned up everything after finishing the job.',
      'Professional service from start to finish. Will book again!',
      'Great attention to detail and reasonable pricing. Very satisfied.',
      'Exceeded my expectations! Very polite and knowledgeable.',
    ];

    for (let i = 0; i < completedBookings.length; i++) {
      const b = completedBookings[i];
      await Review.create({
        booking: b._id,
        customer: b.customer,
        provider: b.provider,
        service: b.service,
        rating: 5 - (i % 2),
        comment: sampleComments[i % sampleComments.length],
      });
    }

    console.log('[Seed] Generating In-App Notifications...');
    for (const b of createdBookings.slice(0, 8)) {
      await Notification.create({
        user: b.provider,
        booking: b._id,
        title: 'New Service Booking',
        message: `Customer created a booking for ${b.bookingDate} at ${b.startTime}`,
        type: 'BOOKING_REQUEST',
        isRead: false,
      });

      await Notification.create({
        user: b.customer,
        booking: b._id,
        title: 'Booking Confirmation',
        message: `Your booking status is currently ${b.status}`,
        type: 'BOOKING_ACCEPTED',
        isRead: true,
      });
    }

    console.log('===========================================================');
    console.log('🎉 SMART SERVICEHUB DATABASE SEEDED SUCCESSFULLY!');
    console.log('===========================================================');
    console.log('DEMO ACCOUNTS READY FOR LIVE TESTING:');
    console.log('-----------------------------------------------------------');
    console.log('🔑 ADMIN:    admin@smartservicehub.com    / admin123');
    console.log('🔑 PROVIDER: provider@smartservicehub.com / provider123');
    console.log('🔑 CUSTOMER: customer@smartservicehub.com / customer123');
    console.log('===========================================================');

    if (require.main === module) {
      process.exit(0);
    }
  } catch (error) {
    console.error('[Seed Error]', error);
    if (require.main === module) {
      process.exit(1);
    }
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
