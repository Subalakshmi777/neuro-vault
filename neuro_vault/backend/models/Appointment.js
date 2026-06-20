const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  department: { type: String, required: true },
  date: { type: String, required: true }, // e.g. "2024-03-28"
  time: { type: String, required: true }, // e.g. "10:30 AM"
  status: { type: String, enum: ['Booked', 'Completed', 'Cancelled'], default: 'Booked' },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
