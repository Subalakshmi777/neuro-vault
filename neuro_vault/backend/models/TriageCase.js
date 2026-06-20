const mongoose = require('mongoose');

const triageCaseSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  symptoms: [{ type: String }],
  severity: { type: Number, min: 1, max: 10 },
  duration: { type: String },
  department: { type: String },
  urgency: { type: String, enum: ['Green', 'Yellow', 'Red'] },
}, { timestamps: true });

module.exports = mongoose.model('TriageCase', triageCaseSchema);
