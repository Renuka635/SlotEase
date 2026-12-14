const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config({
  path: require('path').resolve(__dirname, '..', '.env'),
});

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
  const missingVariables = [
    ['ADMIN_NAME', ADMIN_NAME],
    ['ADMIN_EMAIL', ADMIN_EMAIL],
    ['ADMIN_PASSWORD', ADMIN_PASSWORD],
    ['MONGO_URI', MONGO_URI],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missingVariables.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVariables.join(', ')}`);
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  if (!email || !ADMIN_NAME.trim() || ADMIN_PASSWORD.length < 8) {
    throw new Error('Admin name, email, and a password of at least 8 characters are required.');
  }

  await connectDB();

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('An account already exists for the configured admin email; no changes made.');
      return;
    }

    const admin = new User({
      name: ADMIN_NAME.trim(),
      email,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });

    await admin.save();
    console.log('Initial admin account created successfully.');
  } catch (error) {
    if (error.code === 11000) {
      console.log('An account already exists for the configured admin email; no changes made.');
      return;
    }

    throw error;
  }
};

seedAdmin()
  .catch((error) => {
    console.error(`Admin seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
