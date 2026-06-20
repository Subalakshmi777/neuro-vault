# NeuroVault – Smart Healthcare Platform

NeuroVault is an AI-powered healthcare ecosystem that integrates personal medical records (CareVault) with a smart triage and appointment system (Mediqo).

## Features

- **Unified Authentication**: Single login for Patients, Doctors, and Admins.
- **CareVault**: 
  - OCR document processing (Tesseract).
  - AI-powered structured data extraction (Groq Llama 3).
  - Visual medical timeline.
- **Mediqo**:
  - Rule-based symptom triage.
  - Department and urgency recommendations.
  - Appointment booking system.
- **Role-Based Dashboards**: Premium glassmorphism UI for all users.

## Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, Mongoose.
- **AI**: Groq API (LLM), Tesseract.js (OCR).
- **Database**: MongoDB Atlas.

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
node server.js
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Credentials
Credentials and API keys are stored in `backend/.env` and also listed in `CREDENTIALS.md` at the project root for quick reference.

## Developer Note
The UI is designed to be highly responsive and premium, using teal and emerald gradients with glassmorphism effects.
