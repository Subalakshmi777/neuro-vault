const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const doctors = [
      { name: 'Dr. Sarah Wilson', email: 'sarah.wilson@neurovault.com', password: 'Doctor123!', role: 'Doctor', verified: true },
      { name: 'Dr. James Chen', email: 'james.chen@neurovault.com', password: 'Doctor123!', role: 'Doctor', verified: true },
      { name: 'Dr. Elena Rodriguez', email: 'elena.rodriguez@neurovault.com', password: 'Doctor123!', role: 'Doctor', verified: true },
      { name: 'Dr. Michael Brown', email: 'michael.brown@neurovault.com', password: 'Doctor123!', role: 'Doctor', verified: true },
    ];

    for (const doc of doctors) {
      const exists = await User.findOne({ email: doc.email });
      if (!exists) {
        await User.create(doc);
        console.log(`Created doctor: ${doc.name}`);
      }
    }

    console.log('Doctor seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding doctors:', err);
    process.exit(1);
  }
};

seedDoctors();
