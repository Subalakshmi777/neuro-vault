const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    console.log('Checking for existing Admin...');
    const adminExists = await User.findOne({ role: 'Admin' });
    if (adminExists) {
      console.log('Admin already exists:', adminExists.email);
      process.exit(0);
    }

    console.log('Creating Admin...');
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@neurovault.com',
      password: 'Admin123!', 
      role: 'Admin',
      verified: true
    });

    console.log('Admin created successfully!');
    console.log('Email: admin@neurovault.com');
    process.exit(0);
  } catch (err) {
    console.error('CRITICAL ERROR:', err);
    process.exit(1);
  }
};

seedAdmin();
