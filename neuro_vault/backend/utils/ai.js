const Groq = require('groq-sdk');
const dotenv = require('dotenv');
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const extractStructuredData = async (text) => {
  const prompt = `
    Your task is to process OCR-extracted text from handwritten medical prescriptions. 
    The OCR text may contain spelling mistakes, distorted words, and formatting issues.

    You must:
    1. Correct spelling mistakes intelligently (especially medical terms and medicine names)
    2. Understand context (even if OCR text is noisy or incorrect)
    3. Extract and structure the information into clean JSON

    Extract the following fields:
    - patient_name
    - age
    - admitted_on
    - discharged_on
    - diagnosis
    - medicines (array of objects with: name, dosage, schedule, notes)
    - follow_up

    Important rules:
    - Fix OCR mistakes (e.g., "Peplc Udo D Lae03L" → "Peptic Ulcer Disease")
    - Recognize common medicines (Pantoprazole, Sucralfate, Ondansetron, etc.)
    - Interpret dosage patterns like [1-0-0], [1-1-1]
    - If something is unclear, make a reasonable medical inference
    - Do NOT leave raw OCR text
    - Return ONLY valid JSON (no explanation)

    OCR TEXT:
    ${text}

    JSON Output:
  `;

  try {
    console.log('--- Sending to Groq for Medical Structuring ---');
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(completion.choices[0].message.content);
    console.log('Structured Extraction Success!');
    return result;
  } catch (error) {
    console.error('Groq Extraction Error in extractStructuredData:', error);
    return null;
  }
};

module.exports = { extractStructuredData };
