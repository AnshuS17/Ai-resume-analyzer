const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
const adminRoutes = require('./routes/admin');

const app = express();

let databaseReady = false;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://ai-resume-analyzer-eta-eight.vercel.app',
    'https://ai-resume-analyzer-anshus1702s-projects.vercel.app'
  ],
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();

  if (!databaseReady) {
    return res.status(503).json({ message: 'Database is not connected yet. Please wait or check server logs.' });
  }

  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'AI Resume Analyzer API is running',
    frontend: 'http://localhost:3000',
    health: '/api/health'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Resume AI API is running',
    database: databaseReady ? 'connected' : 'disconnected'
  });
});

const { MongoMemoryServer } = require('mongodb-memory-server');

// Connect to MongoDB
const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;
    console.log('🔍 Checking MONGODB_URI:', uri ? 'Found' : 'Not found');

    if (!uri) {
      console.log('⚠️ MONGODB_URI not found. Starting local in-memory database...');
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
    } else {
      console.log('✅ MONGODB_URI found:', uri);
    }

    await mongoose.connect(uri);
    databaseReady = true;
    console.log(`✅ MongoDB connected successfully (${uri.includes('localhost') || uri.includes('127.0.0.1') ? 'Local' : 'Cloud'})`);
  } catch (err) {
    databaseReady = false;
    console.error('❌ MongoDB connection error:', err.message);
    console.log('⚠️ Falling back to in-memory database...');
    try {
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      databaseReady = true;
      console.log('✅ Connected to in-memory database as fallback');
    } catch (fallbackErr) {
      console.error('❌ Even in-memory database failed:', fallbackErr.message);
    }
  }
};

connectDB();

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
