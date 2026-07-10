require('dotenv/config');
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    const adminEmail = 'admin@fooddelivery.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('Admin account already exists');
    } else {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        phone: '+923181712345',
        password: 'admin123',
        role: 'admin',
      });
      console.log('Admin account created successfully');
      console.log('Email: admin@fooddelivery.com');
      console.log('Password: admin123');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();