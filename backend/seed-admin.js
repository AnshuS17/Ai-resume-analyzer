/**
 * Run this script once to create the initial admin user.
 * Usage: node seed-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ username: 'admin' });
    if (existing) {
      console.log('Admin user already exists. Username: admin');
      process.exit(0);
    }

    const admin = await User.create({
      username: 'admin',
      email: 'admin@resumeai.com',
      password: 'admin@123',   // Change this after first login!
      role: 'admin'
    });

    console.log('✅ Admin user created successfully!');
    console.log('   Username: admin');
    console.log('   Password: admin@123');
    console.log('   ⚠️  Please change the password after first login.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

seedAdmin();
