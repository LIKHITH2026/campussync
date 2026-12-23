require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const email = process.env.ADMIN_EMAIL || 'admin@campussync.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin already exists:', email);
  } else {
    const hashed = await bcrypt.hash(password, 10);
    await User.create({
      name: 'System Admin',
      email,
      password: hashed,
      role: 'admin'
    });
    console.log('Admin created:', email);
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});