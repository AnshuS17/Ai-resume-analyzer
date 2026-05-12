# ResumeAI — Full-Stack MERN Resume Analyzer

An AI-powered resume analysis platform built with MongoDB, Express, React, and Node.js.
Uses the Anthropic Claude API to analyze resumes, detect job roles, generate improvement
suggestions, and surface job search links across 8+ major platforms.

---

## Features

**User Side**
- Secure registration with unique username + email validation
- Login with username or email; JWT-based session management
- Upload resume (PDF, DOCX, DOC, TXT — up to 10MB)
- AI analysis: job role detection, skills extraction, resume scoring (0–100)
- ATS keyword recommendations and actionable improvement tips
- Direct job search links for LinkedIn, Indeed, Glassdoor, Naukri, Monster, Wellfound, Internshala, Shine
- Full history of uploaded resumes with delete capability

**Admin Side**
- Separate admin portal with role-protected routes
- Platform stats: total users, active users, total resumes, weekly activity
- User management: search, activate/deactivate, permanently delete
- Resume oversight: view all uploads across every user with analysis summaries

---

## Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Anthropic API key (from https://console.anthropic.com)

---

## Setup Instructions

### 1. Clone / extract the project

```
resume-ai/
  backend/
  frontend/
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in:

```
PORT=5001
MONGODB_URI=mongodb://localhost:27017/resume-ai
JWT_SECRET=change_this_to_a_long_random_string
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Install dependencies and create the admin account:

```bash
npm install
node seed-admin.js
```

This creates: username `admin` / password `admin@123`

Start the backend:

```bash
npm run dev        # development (with nodemon)
# or
npm start          # production
```

### 3. Configure and start the frontend

```bash
cd ../frontend
npm install
npm start
```

The app opens at http://localhost:3000. The backend must be running at port 5001.

---

## Usage

**Regular users** register at `/register`, then upload resumes from the dashboard.
Analysis typically completes in 10–20 seconds.

**Admin** logs in at `/login` with credentials set by the seed script.
The system automatically routes admins to `/admin` and users to `/dashboard`.

---

## Architecture Overview

```
frontend/src/
  pages/          — LoginPage, RegisterPage, UserDashboard, UploadResume,
                    ResumeResults, MyResumes, AdminDashboard, AdminUsers, AdminResumes
  components/     — Layout (user sidebar), AdminLayout (admin sidebar)
  context/        — AuthContext (auth state + axios instance)

backend/
  server.js       — Express entry point
  routes/
    auth.js       — /api/auth/register, /login, /me
    resume.js     — /api/resume/upload, /my-resumes, /:id
    admin.js      — /api/admin/stats, /users, /resumes
  models/
    User.js       — username, email, password (bcrypt), role, isActive
    Resume.js     — analysis result, job links, status
  middleware/
    auth.js       — JWT protect + adminOnly guards
```

---

## Deployment Notes

For production, set the frontend `proxy` (or `REACT_APP_API_URL`) to point to your
deployed backend URL. Build the frontend with `npm run build` and serve the `build/`
directory from the backend or a CDN.

Ensure the `uploads/` directory is writable by the Node process, or configure an
object storage provider (S3, Cloudinary) for persistent file storage.
