require('dotenv').config();
const connectDB = require('../config/db');
const { User } = require('../models/User');

/**
 * CLI helper to create or ensure an initial admin user exists.
 * Usage: npm run seed:admin
 */
const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@foodbridge.com').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log(`Admin user already exists: ${adminEmail}`);
      process.exit(0);
    }

    await User.create({
      name: process.env.ADMIN_NAME || 'FoodBridge Admin',
      email: adminEmail,
      phone: process.env.ADMIN_PHONE || '9999999999',
      password: adminPassword,
      address: process.env.ADMIN_ADDRESS || 'FoodBridge HQ',
      role: 'admin',
      accountStatus: 'active',
    });

    console.log(`Seeded admin account successfully: ${adminEmail}`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
