const mongoose = require('mongoose');

const jobMatchSchema = new mongoose.Schema({
  title: String,
  company: String,
  location: String,
  url: String,
  platform: String,
  matchScore: Number,
  salary: String,
  description: String
});

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  extractedText: {
    type: String,
    default: ''
  },
  analysis: {
    detectedRoles: [String],
    primaryRole: String,
    roleFit: {
      bestFit: String,
      fitScore: Number,
      fitLevel: String,
      reasons: [String],
      roleMatches: [{
        role: String,
        score: Number,
        why: String
      }],
      nextSteps: [String]
    },
    skills: [String],
    experience: String,
    education: String,
    summary: String,
    strengths: [String],
    improvements: [String],
    score: Number,
    atsScore: Number,
    atsAnalysis: {
      keywordOptimization: Number,
      formatting: Number,
      contactInfo: Number,
      experienceDetails: Number,
      educationDetails: Number,
      skillsSection: Number,
      fileFormat: Number,
      atsRecommendations: [String]
    },
    keywords: [String]
  },
  jobMatches: [jobMatchSchema],
  jobSearchLinks: [{
    platform: String,
    url: String,
    query: String
  }],
  status: {
    type: String,
    enum: ['pending', 'analyzing', 'completed', 'error'],
    default: 'pending'
  },
  errorMessage: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

resumeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Resume', resumeSchema);
