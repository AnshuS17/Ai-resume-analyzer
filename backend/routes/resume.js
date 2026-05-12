const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Resume = require('../models/Resume');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${req.user._id}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, DOCX, and TXT files are allowed'));
    }
  }
});

// Extract text from uploaded file
async function extractText(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  try {
    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } else if (ext === '.txt') {
      return fs.readFileSync(filePath, 'utf-8');
    } else {
      // For DOC/DOCX, return placeholder (would need mammoth in production)
      return fs.readFileSync(filePath, 'utf-8').replace(/[^\x20-\x7E\n]/g, ' ');
    }
  } catch (err) {
    console.error('Text extraction error:', err);
    return '';
  }
}

// Call Claude AI for resume analysis
async function analyzeWithClaude(resumeText) {
  const prompt = `You are an expert resume analyst and career coach. Analyze the following resume text and provide a comprehensive analysis including ATS optimization scoring.

Resume Text:
"""
${resumeText.substring(0, 8000)}
"""

Respond ONLY with a valid JSON object (no markdown, no backticks) with this exact structure:
{
  "detectedRoles": ["list of 3-5 specific job roles this person is suitable for"],
  "primaryRole": "the single most suitable job role",
  "roleFit": {
    "bestFit": "clear sentence like 'You are best fit for Web Developer' or 'You are best fit for Software Developer'",
    "fitScore": 82,
    "fitLevel": "Excellent fit | Strong fit | Good fit | Needs preparation",
    "reasons": ["3-4 concrete reasons from the resume that support this role fit"],
    "roleMatches": [
      { "role": "Web Developer", "score": 85, "why": "short reason based on resume evidence" },
      { "role": "Software Developer", "score": 78, "why": "short reason based on resume evidence" },
      { "role": "Frontend Developer", "score": 74, "why": "short reason based on resume evidence" }
    ],
    "nextSteps": ["3-4 specific skills/projects/certifications to improve fit for the top role"]
  },
  "skills": ["list of 10-15 technical and soft skills extracted from resume"],
  "experience": "brief summary of experience level (e.g., '5 years in software development')",
  "education": "highest education qualification",
  "summary": "2-3 sentence professional summary of the candidate",
  "strengths": ["list of 4-5 key strengths"],
  "improvements": ["list of 5-7 specific actionable improvements to make the resume better"],
  "score": 75,
  "atsScore": 78,
  "atsAnalysis": {
    "keywordOptimization": 85,
    "formatting": 80,
    "contactInfo": 90,
    "experienceDetails": 75,
    "educationDetails": 85,
    "skillsSection": 80,
    "fileFormat": 95,
    "atsRecommendations": ["Add more industry-specific keywords", "Use standard section headers", "Include quantifiable achievements"]
  },
  "keywords": ["list of 10-12 ATS keywords to include"],
  "jobSearchQueries": ["query1 for job search", "query2 for job search", "query3 for job search"]
}

The score should be between 0-100 based on completeness, clarity, and professional presentation.
The atsScore should be between 0-100 based on how well the resume would perform in ATS systems, considering:
- Keyword optimization for the target role
- Proper formatting and structure
- Contact information completeness
- Experience details with quantifiable achievements
- Education details
- Skills section with relevant keywords
- File format compatibility (PDF preferred)
- Use of standard section headers
- Absence of graphics/images that ATS can't read`;

  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        }
      }
    );

    const content = response.data.content[0].text;
    // Strip any markdown fences if present
    const cleaned = content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Claude API error:', err.response?.data || err.message);
    // Return fallback analysis
    return {
      detectedRoles: ['Software Developer', 'Full Stack Engineer'],
      primaryRole: 'Software Developer',
      roleFit: {
        bestFit: 'You are best fit for Software Developer',
        fitScore: 68,
        fitLevel: 'Good fit',
        reasons: [
          'The resume includes technical skills relevant to software development',
          'Problem solving and communication are useful for developer roles',
          'The profile can be strengthened with clearer project outcomes'
        ],
        roleMatches: [
          { role: 'Software Developer', score: 68, why: 'General programming and problem-solving skills are present' },
          { role: 'Web Developer', score: 62, why: 'Some transferable development skills are present' },
          { role: 'Full Stack Engineer', score: 58, why: 'Could be a fit with stronger backend and frontend project evidence' }
        ],
        nextSteps: [
          'Add 2-3 portfolio projects with live links',
          'Mention frameworks, databases, and tools used in each project',
          'Add measurable impact such as performance, users, or automation saved'
        ]
      },
      skills: ['JavaScript', 'Problem Solving', 'Communication'],
      experience: 'Experience details found in resume',
      education: 'Degree information found in resume',
      summary: 'Candidate profile extracted from resume.',
      strengths: ['Technical knowledge', 'Professional experience'],
      improvements: [
        'Add quantifiable achievements with metrics',
        'Include a professional summary at the top',
        'Add relevant keywords for ATS optimization',
        'Improve formatting and visual hierarchy',
        'Add links to portfolio or GitHub'
      ],
      score: 60,
      atsScore: 55,
      atsAnalysis: {
        keywordOptimization: 45,
        formatting: 60,
        contactInfo: 70,
        experienceDetails: 50,
        educationDetails: 65,
        skillsSection: 55,
        fileFormat: 90,
        atsRecommendations: [
          'Add more industry-specific keywords related to target roles',
          'Use standard section headers like "EXPERIENCE", "EDUCATION", "SKILLS"',
          'Include quantifiable achievements with numbers and metrics',
          'Ensure contact information is complete and professional',
          'Use a clean, simple format without complex graphics'
        ]
      },
      keywords: ['leadership', 'collaboration', 'problem-solving'],
      jobSearchQueries: ['software developer jobs', 'full stack developer', 'web developer']
    };
  }
}

// Generate job board search links
function generateJobLinks(analysis) {
  const role = encodeURIComponent(analysis.primaryRole || 'software developer');
  const queries = analysis.jobSearchQueries || [analysis.primaryRole];

  return [
    {
      platform: 'LinkedIn',
      url: `https://www.linkedin.com/jobs/search/?keywords=${role}`,
      query: analysis.primaryRole
    },
    {
      platform: 'Indeed',
      url: `https://www.indeed.com/jobs?q=${role}`,
      query: analysis.primaryRole
    },
    {
      platform: 'Glassdoor',
      url: `https://www.glassdoor.com/Job/jobs.htm?suggestCount=0&suggestChosen=false&clickSource=searchBtn&typedKeyword=${role}&sc.keyword=${role}`,
      query: analysis.primaryRole
    },
    {
      platform: 'Naukri',
      url: `https://www.naukri.com/${encodeURIComponent((analysis.primaryRole || '').toLowerCase().replace(/\s+/g, '-'))}-jobs`,
      query: analysis.primaryRole
    },
    {
      platform: 'Monster',
      url: `https://www.monster.com/jobs/search?q=${role}`,
      query: analysis.primaryRole
    },
    {
      platform: 'AngelList (Wellfound)',
      url: `https://wellfound.com/jobs?roles%5B%5D=${role}`,
      query: analysis.primaryRole
    },
    {
      platform: 'Internshala',
      url: `https://internshala.com/jobs/${encodeURIComponent((analysis.primaryRole || '').toLowerCase().replace(/\s+/g, '-'))}-jobs`,
      query: analysis.primaryRole
    },
    {
      platform: 'Shine',
      url: `https://www.shine.com/job-search/${encodeURIComponent((analysis.primaryRole || '').toLowerCase().replace(/\s+/g, '-'))}-jobs`,
      query: analysis.primaryRole
    }
  ];
}

// POST /api/resume/upload
router.post('/upload', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Create initial resume record
    const resume = await Resume.create({
      userId: req.user._id,
      fileName: req.file.originalname,
      filePath: req.file.path,
      status: 'analyzing'
    });

    // Extract text
    const extractedText = await extractText(req.file.path, req.file.originalname);

    if (!extractedText || extractedText.trim().length < 50) {
      resume.status = 'error';
      resume.errorMessage = 'Could not extract sufficient text from the resume. Please ensure the file is not scanned/image-based.';
      await resume.save();
      return res.status(400).json({ message: resume.errorMessage });
    }

    resume.extractedText = extractedText;
    await resume.save();

    // Analyze with Claude
    const analysis = await analyzeWithClaude(extractedText);
    const jobLinks = generateJobLinks(analysis);

    resume.analysis = {
      detectedRoles: analysis.detectedRoles || [],
      primaryRole: analysis.primaryRole || '',
      roleFit: analysis.roleFit || {},
      skills: analysis.skills || [],
      experience: analysis.experience || '',
      education: analysis.education || '',
      summary: analysis.summary || '',
      strengths: analysis.strengths || [],
      improvements: analysis.improvements || [],
      score: analysis.score || 0,
      atsScore: analysis.atsScore || 0,
      atsAnalysis: analysis.atsAnalysis || {},
      keywords: analysis.keywords || []
    };
    resume.jobSearchLinks = jobLinks;
    resume.status = 'completed';
    await resume.save();

    res.json({
      message: 'Resume analyzed successfully',
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        analysis: resume.analysis,
        jobSearchLinks: resume.jobSearchLinks,
        status: resume.status,
        createdAt: resume.createdAt
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error processing resume: ' + error.message });
  }
});

// GET /api/resume/my-resumes
router.get('/my-resumes', protect, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-extractedText');

    res.json({ resumes });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching resumes' });
  }
});

// GET /api/resume/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json({ resume });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching resume' });
  }
});

// DELETE /api/resume/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Delete file
    if (fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }

    await resume.deleteOne();
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting resume' });
  }
});

module.exports = router;
