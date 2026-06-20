const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const TriageCase = require('../models/TriageCase');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const MedicalRecord = require('../models/MedicalRecord');
const router = express.Router();

// Rule-based Triage Logic
const calculateTriage = (symptoms, severity) => {
  let department = 'General Medicine';
  let urgency = 'Green';

  if (severity >= 8) urgency = 'Red';
  else if (severity >= 5) urgency = 'Yellow';

  const lowerSymptoms = Array.isArray(symptoms) ? symptoms.map(s => s.toLowerCase()) : [];
  if (lowerSymptoms.some(s => s.includes('heart') || s.includes('chest') || s.includes('palpitation'))) department = 'Cardiology';
  else if (lowerSymptoms.some(s => s.includes('bone') || s.includes('fracture') || s.includes('joint'))) department = 'Orthopedics';
  else if (lowerSymptoms.some(s => s.includes('skin') || s.includes('rash') || s.includes('itch'))) department = 'Dermatology';
  else if (lowerSymptoms.some(s => s.includes('stomach') || s.includes('acid') || s.includes('digestion'))) department = 'Gastroenterology';
  else if (lowerSymptoms.some(s => s.includes('brain') || s.includes('nerve') || s.includes('headache'))) department = 'Neurology';

  return { department, urgency };
};

// @route   GET /api/mediqo/hospitals
router.get('/hospitals', protect, async (req, res) => {
  try {
    const { department } = req.query;
    let query = {};
    if (department) {
      query.departments = department;
    }
    const hospitals = await Hospital.find(query);
    res.json(hospitals);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/mediqo/doctors
router.get('/doctors', protect, async (req, res) => {
  try {
    const { hospitalId, department } = req.query;
    let query = { role: 'Doctor' };
    if (hospitalId) query.hospitalId = hospitalId;
    if (department) query.specialization = department;
    
    const doctors = await User.find(query).select('-password');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/mediqo/triage
router.post('/triage', protect, authorize('Patient', 'Admin'), async (req, res) => {
  const { symptoms, severity, duration } = req.body;
  try {
    const { department, urgency } = calculateTriage(symptoms, severity);
    const triage = await TriageCase.create({
      patientId: req.user._id,
      symptoms,
      severity,
      duration,
      department,
      urgency,
    });
    res.status(201).json(triage);
  } catch (error) {
    res.status(500).json({ message: 'Triage failed', error: error.message });
  }
});

// @route   GET /api/mediqo/history
router.get('/history', protect, async (req, res) => {
  try {
    const triageHistory = await TriageCase.find({ patientId: req.user._id }).sort('-createdAt');
    res.json(triageHistory);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/mediqo/appointment
router.post('/appointment', protect, authorize('Patient', 'Admin'), async (req, res) => {
  const { hospitalId, doctorId, department, date, time } = req.body;
  try {
    // Check for double booking
    const existing = await Appointment.findOne({ doctorId, date, time, status: 'Booked' });
    if (existing) {
      return res.status(400).json({ message: 'Slot already booked' });
    }

    const appointment = await Appointment.create({
      patientId: req.user._id,
      hospitalId,
      doctorId,
      department,
      date,
      time,
    });
    
    // Logic to update availability would go here (optional implementation)
    
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/mediqo/appointments
router.get('/appointments', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .populate('hospitalId', 'name location')
      .populate('doctorId', 'name specialization')
      .sort('date');
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/mediqo/appointment/:id
router.delete('/appointment/:id', protect, authorize('Patient', 'Admin'), async (req, res) => {
  try {
    await Appointment.findOneAndDelete({ _id: req.params.id, patientId: req.user._id });
    res.json({ message: 'Appointment cancelled' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/mediqo/patient-summary
router.get('/patient-summary', protect, authorize('Patient', 'Admin'), async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patientId: req.user._id })
      .sort('-createdAt')
      .limit(3);
    const summary = records.map(r => ({
      diagnosis: r.structuredData?.diagnosis,
      date: r.createdAt
    }));
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
