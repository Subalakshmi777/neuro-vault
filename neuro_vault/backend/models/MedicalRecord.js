const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileUrl: { type: String },
  extractedText: { type: String },
  structuredData: {
    patient_name: { type: String },
    age: { type: String },
    admitted_on: { type: String },
    discharged_on: { type: String },
    diagnosis: { type: String },
    medicines: [{ 
      name: String, 
      dosage: String, 
      schedule: String, 
      notes: String 
    }],
    follow_up: { type: String },
  },
  verified: { type: Boolean, default: false },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
