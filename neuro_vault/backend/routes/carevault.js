const express = require('express');
const multer = require('multer');
const { protect, authorize } = require('../middleware/auth');
const MedicalRecord = require('../models/MedicalRecord');
const { performTesseractOCR, performGoogleVisionOCR } = require('../utils/ocr');
const { extractStructuredData } = require('../utils/ai');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

// @route   POST /api/carevault/upload
// @desc    Upload prescription/report, run OCR (Tesseract or Google Vision) and AI extraction
router.post('/upload', protect, authorize('Patient', 'Admin'), upload.single('file'), async (req, res) => {
  try {
    const { docType } = req.body; // 'Printed' or 'Handwritten'
    
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    console.log(`--- [CAREVAULT] Upload Started --- Type: ${docType}`);
    
    let ocrText = '';
    if (docType === 'Handwritten') {
      ocrText = await performGoogleVisionOCR(req.file.path);
    } else {
      ocrText = await performTesseractOCR(req.file.path);
    }

    if (!ocrText) {
      console.warn('OCR resulted in empty text. Proceeding to AI extraction anyway...');
    }

    console.log('Sending to medical AI parser...');
    const structuredData = await extractStructuredData(ocrText);

    const record = await MedicalRecord.create({
      patientId: req.user._id,
      fileUrl: req.file.path,
      extractedText: ocrText,
      structuredData: structuredData || {},
    });

    res.status(201).json(record);
  } catch (error) {
    console.error('CAREVAULT UPLOAD ERROR:', error);
    res.status(500).json({ 
      message: 'OCR or AI Extraction failed', 
      error: error.message 
    });
  }
});

// @route   GET /api/carevault/records
router.get('/records', protect, async (req, res) => {
  try {
    const query = req.user.role === 'Patient' ? { patientId: req.user._id } : {};
    const records = await MedicalRecord.find(query).sort('-createdAt');
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
