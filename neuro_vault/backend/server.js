const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Database Connection with Retry
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected Successfully');
  } catch (err) {
    console.error('MongoDB Connection Error:', err.message);
    // Retry logic
    console.log('Retrying in 5 seconds...');
    setTimeout(connectDB, 5000);
  }
};

connectDB();

// Basic Route
app.get('/', (req, res) => {
  res.send('NeuroVault API is running...');
});

// Import Routes
const authRoutes = require('./routes/auth');
const carevaultRoutes = require('./routes/carevault');
const mediqoRoutes = require('./routes/mediqo');

app.use('/api/auth', authRoutes);
app.use('/api/carevault', carevaultRoutes);
app.use('/api/mediqo', mediqoRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
