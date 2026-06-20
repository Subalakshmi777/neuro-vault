const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Hospital = require('./models/Hospital');
const User = require('./models/User');

dotenv.config();

const hospitals = [
  {
    name: "St. Sapphire Medical Center",
    location: "Main City, Downtown",
    departments: ["Cardiology", "Dermatology", "Neurology", "General Medicine"],
    coordinates: { lat: 40.7128, lng: -74.0060 }
  },
  {
    name: "Digital Health Institute",
    location: "North District, Tech Hub",
    departments: ["Gastroenterology", "Orthopedics", "General Medicine"],
    coordinates: { lat: 40.7306, lng: -73.9352 }
  },
  {
    name: "NeuroVault Wellness Clinic",
    location: "East Side, Medical Plaza",
    departments: ["Neurology", "Psychiatry", "General Medicine"],
    coordinates: { lat: 40.7589, lng: -73.9851 }
  },
  {
    name: "City General Hospital",
    location: "West Side, University Area",
    departments: ["Surgery", "Emergency", "Cardiology", "Orthopedics"],
    coordinates: { lat: 40.7851, lng: -73.9683 }
  }
];

const doctors = [
  { name: "Dr. James Wilson", email: "wilson@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Cardiology" },
  { name: "Dr. Sarah Adams", email: "adams@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Dermatology" },
  { name: "Dr. Robert Chen", email: "chen@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Neurology" },
  { name: "Dr. Elena Rodriguez", email: "rodriquez@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Orthopedics" },
  { name: "Dr. Michael Brown", email: "brown@neurovault.com", password: "Password123!", role: "Doctor", specialization: "General Medicine" },
  { name: "Dr. Lisa Wang", email: "wang@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Gastroenterology" },
  { name: "Dr. David Miller", email: "miller@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Neurology" },
  { name: "Dr. Sophie Turner", email: "turner@neurovault.com", password: "Password123!", role: "Doctor", specialization: "Cardiology" }
];

const availabilitySlots = [
  { date: "2026-05-10", timeSlots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "04:00 PM"] },
  { date: "2026-05-11", timeSlots: ["10:30 AM", "11:30 AM", "01:30 PM", "03:30 PM"] },
  { date: "2026-05-12", timeSlots: ["09:00 AM", "12:00 PM", "03:00 PM"] },
  { date: "2026-05-13", timeSlots: ["08:30 AM", "10:30 AM", "01:00 PM", "04:30 PM"] }
];

const seedMediqo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing
    await Hospital.deleteMany({});
    // We don't want to delete all Users, only Doctors for seeding
    await User.deleteMany({ role: 'Doctor' });

    // Seed Hospitals
    const createdHospitals = await Hospital.create(hospitals);
    console.log(`Seeded ${createdHospitals.length} hospitals`);

    // Seed Doctors
    for (let i = 0; i < doctors.length; i++) {
        // Assign to a hospital
        const hospital = createdHospitals[i % createdHospitals.length];
        
        await User.create({
            ...doctors[i],
            hospitalId: hospital._id,
            availability: availabilitySlots,
            verified: true
        });
    }

    console.log(`Seeded ${doctors.length} specialized doctors with availability for MAY 2026`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedMediqo();
