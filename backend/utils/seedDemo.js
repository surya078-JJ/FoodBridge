require('dotenv').config();
const connectDB = require('../config/db');
const { User } = require('../models/User');
const { Donation } = require('../models/Donation');

const demoUsers = [
  {
    name: 'GreenLeaf Bistro & Catering',
    email: 'donor@foodbridge.org',
    phone: '+91 98765 43210',
    password: 'Password@123',
    address: '42 MG Road, Indiranagar, Bengaluru 560038',
    role: 'donor',
    accountStatus: 'active',
  },
  {
    name: 'HopeHands Community Shelter',
    email: 'ngo@foodbridge.org',
    phone: '+91 99001 22334',
    password: 'Password@123',
    address: '105 4th Block, Koramangala, Bengaluru 560034',
    role: 'ngo',
    accountStatus: 'active',
  },
  {
    name: 'Arjun Mehta',
    email: 'volunteer@foodbridge.org',
    phone: '+91 97310 55443',
    password: 'Password@123',
    address: '29 12th Main, Jayanagar, Bengaluru 560011',
    role: 'volunteer',
    accountStatus: 'active',
  },
  {
    name: 'Aarav Sharma (System Admin)',
    email: 'admin@foodbridge.org',
    phone: '+91 90000 10001',
    password: 'Password@123',
    address: 'FoodBridge HQ, Residency Road, Bengaluru 560025',
    role: 'admin',
    accountStatus: 'active',
  },
];

const seedDemo = async () => {
  try {
    await connectDB();

    const userMap = {};
    for (const u of demoUsers) {
      let existing = await User.findOne({ email: u.email });
      if (!existing) {
        existing = await User.create(u);
        console.log(`Created demo ${u.role}: ${u.email}`);
      } else {
        console.log(`Demo ${u.role} already exists: ${u.email}`);
      }
      userMap[u.role] = existing;
    }

    const existingDonations = await Donation.countDocuments({
      donorId: userMap.donor._id,
    });

    if (existingDonations === 0) {
      const now = Date.now();
      await Donation.insertMany([
        {
          donorId: userMap.donor._id,
          foodName: 'Vegetable Biryani & Raita Trays',
          category: 'Cooked Meals',
          description:
            'Freshly cooked aromatic vegetable biryani packed in hygienic food-grade trays with sealed cucumber raita cups.',
          quantity: 60,
          unit: 'plates',
          preparationTime: new Date(now - 90 * 60 * 1000),
          pickupAddress: '42 MG Road, Indiranagar, Bengaluru 560038',
          collectionDeadline: new Date(now + 6 * 60 * 60 * 1000),
          contactNumber: '+91 98765 43210',
          status: 'Available',
        },
        {
          donorId: userMap.donor._id,
          foodName: 'Whole Wheat Sandwich & Croissant Boxes',
          category: 'Bakery & Bread',
          description:
            'Individually wrapped vegetarian sandwiches and freshly baked croissants from morning event surplus.',
          quantity: 45,
          unit: 'packets',
          preparationTime: new Date(now - 2 * 60 * 60 * 1000),
          pickupAddress: '42 MG Road, Indiranagar, Bengaluru 560038',
          collectionDeadline: new Date(now + 8 * 60 * 60 * 1000),
          contactNumber: '+91 98765 43210',
          status: 'Available',
        },
        {
          donorId: userMap.donor._id,
          foodName: 'Assorted Fresh Apples & Bananas',
          category: 'Fresh Produce',
          description:
            'Sorted fresh fruits stored in clean crates, ready for immediate NGO pickup and distribution.',
          quantity: 25,
          unit: 'kg',
          preparationTime: new Date(now - 3 * 60 * 60 * 1000),
          pickupAddress: '42 MG Road, Indiranagar, Bengaluru 560038',
          collectionDeadline: new Date(now + 10 * 60 * 60 * 1000),
          contactNumber: '+91 98765 43210',
          status: 'Available',
        },
      ]);
      console.log('Seeded 3 sample donations.');
    }

    console.log('Demo seed completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Demo seed failed:', error.message);
    process.exit(1);
  }
};

seedDemo();
