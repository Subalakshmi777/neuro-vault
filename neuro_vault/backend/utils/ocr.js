const Tesseract = require('tesseract.js');
const vision = require('@google-cloud/vision');
const dotenv = require('dotenv');
dotenv.config();

// Google Vision Client (Requires valid JSON key in GOOGLE_APPLICATION_CREDENTIALS)
let visionClient;
try {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    visionClient = new vision.ImageAnnotatorClient();
  }
} catch (err) {
  console.warn('Google Vision client failed to initialize:', err.message);
}

const performTesseractOCR = async (imagePath) => {
  try {
    console.log(`Starting Tesseract OCR (Printed) for: ${imagePath}`);
    const { data: { text } } = await Tesseract.recognize(imagePath, 'eng');
    console.log(`Tesseract Finished. length: ${text.length}`);
    return text;
  } catch (error) {
    console.error('Tesseract Error:', error);
    throw error;
  }
};

const performGoogleVisionOCR = async (imagePath) => {
  try {
    if (!visionClient) throw new Error('Google Vision API is not configured. Please add GOOGLE_APPLICATION_CREDENTIALS to .env');
    
    console.log(`Starting Google Vision OCR (Handwritten) for: ${imagePath}`);
    const [result] = await visionClient.documentTextDetection(imagePath);
    const fullTextAnnotation = result.fullTextAnnotation;
    const text = fullTextAnnotation ? fullTextAnnotation.text : '';
    
    console.log(`Google Vision Finished. length: ${text.length}`);
    return text;
  } catch (error) {
    console.error('Google Vision Error:', error);
    throw error;
  }
};

module.exports = { performTesseractOCR, performGoogleVisionOCR };
