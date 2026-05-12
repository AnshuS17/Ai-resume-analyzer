import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../context/AuthContext';

function ScoreRing({ score }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const fill = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="score-ring">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#1e1e2e" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={fill}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s ease' }}
        />
      </svg>
      <div className="score-ring-value">
        <span style={{ color }}>{score}</span>
        <span className="score-label">/ 100</span>
      </div>
    </div>
  );
}

const PLATFORM_EMOJIS = {
  'LinkedIn': '🔗', 'Indeed': '🔎', 'Glassdoor': '🏢',
  'Naukri': '🇮🇳', 'Monster': '👾', 'AngelList (Wellfound)': '🚀',
  'Internshala': '🎓', 'Shine': '✨'
};

function getRoleFit(analysis) {
  const score = analysis?.roleFit?.fitScore ?? analysis?.score ?? 0;
  const primaryRole = analysis?.primaryRole || 'Software Developer';

  return {
    bestFit: analysis?.roleFit?.bestFit || `You are best fit for ${primaryRole}`,
    fitScore: score,
    fitLevel: analysis?.roleFit?.fitLevel || (score >= 80 ? 'Excellent fit' : score >= 65 ? 'Strong fit' : score >= 50 ? 'Good fit' : 'Needs preparation'),
    reasons: analysis?.roleFit?.reasons?.length
      ? analysis.roleFit.reasons
      : [
          `Your resume shows skills related to ${primaryRole}.`,
          'The detected experience and projects indicate a relevant career direction.',
          'Improving project impact and ATS keywords can strengthen this fit.'
        ],
    roleMatches: analysis?.roleFit?.roleMatches?.length
      ? analysis.roleFit.roleMatches
      : (analysis?.detectedRoles || [primaryRole]).slice(0, 4).map((role, index) => ({
          role,
          score: Math.max(45, score - index * 6),
          why: index === 0 ? 'Top match based on your resume profile' : 'Relevant match based on detected skills'
        })),
    nextSteps: analysis?.roleFit?.nextSteps?.length
      ? analysis.roleFit.nextSteps
      : [
          'Add role-specific projects with measurable outcomes',
          'Include tools, frameworks, and technologies used in each project',
          'Tailor your summary and keywords to the role you want most'
        ]
  };
}

export default function ResumeResults() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/resume/${id}`)
      .then(res => setResume(res.data.resume))
      .catch(() => setError('Could not load resume analysis.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (error) return <div className="alert alert-error" style={{ margin: 40 }}>{error}</div>;
  if (!resume) return null;

  const { analysis, jobSearchLinks } = resume;
  const roleFit = getRoleFit(analysis);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/my-resumes">My Resumes</Link>
        <span className="breadcrumb-sep">›</span>
        <span>{resume.fileName}</span>
      </div>

      <div className="page-header">
        <h1 className="page-title">Analysis Results</h1>
        <p className="page-subtitle">AI-powered breakdown of your resume</p>
      </div>

      {/* Top summary bar */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
        <ScoreRing score={analysis?.score || 0} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Primary Detected Role</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 12 }}>
            {analysis?.primaryRole || 'Not detected'}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {analysis?.detectedRoles?.map(role => (
              <span key={role} className="tag">{role}</span>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Resume Score</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--text-muted)' }}>
            {analysis?.score >= 70 ? '✅ Strong resume' : analysis?.score >= 50 ? '⚠️ Needs improvement' : '❌ Major gaps found'}
          </div>
        </div>
      </div>

      {/* ATS Score Section */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 'bold', color: analysis?.atsScore >= 70 ? '#22c55e' : analysis?.atsScore >= 50 ? '#f59e0b' : '#ef4444' }}>
                {analysis?.atsScore || 0}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>ATS Score</div>
            </div>
            <div style={{ height: 40, width: 1, background: 'var(--border)' }}></div>
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, marginBottom: 8, fontSize: 18 }}>🎯 Applicant Tracking System (ATS) Compatibility</h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>
              {analysis?.atsScore >= 80 ? 'Excellent ATS compatibility - your resume should pass most systems' :
               analysis?.atsScore >= 60 ? 'Good ATS compatibility - minor improvements recommended' :
               'Poor ATS compatibility - significant improvements needed'}
            </p>
          </div>
        </div>

        {analysis?.atsAnalysis && (
          <div style={{ marginTop: 20 }}>
            <h4 style={{ marginBottom: 12, fontSize: 14, fontWeight: 600 }}>ATS Breakdown</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {Object.entries(analysis.atsAnalysis).filter(([key]) => key !== 'atsRecommendations').map(([key, value]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 6 }}>
                  <span style={{ fontSize: 13, textTransform: 'capitalize' }}>
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                  <span style={{ fontWeight: 600, color: value >= 70 ? '#22c55e' : value >= 50 ? '#f59e0b' : '#ef4444' }}>
                    {value}%
                  </span>
                </div>
              ))}
            </div>

            {analysis.atsAnalysis.atsRecommendations && analysis.atsAnalysis.atsRecommendations.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <h5 style={{ marginBottom: 8, fontSize: 13, fontWeight: 600 }}>ATS Recommendations</h5>
                <ul style={{ margin: 0, paddingLeft: 16 }}>
                  {analysis.atsAnalysis.atsRecommendations.map((rec, i) => (
                    <li key={i} style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="results-grid">
        {/* Role Fit */}
        <div className="card results-grid-wide role-fit-card">
          <div className="role-fit-header">
            <div>
              <h3 className="card-title" style={{ marginBottom: 6 }}>🎯 Career Role Fit</h3>
              <p className="role-fit-statement">{roleFit.bestFit}</p>
            </div>
            <div className="role-fit-score">
              <span>{roleFit.fitScore}</span>
              <small>/ 100</small>
            </div>
          </div>

          <div className="role-fit-meta">
            <span className="tag tag-success">{roleFit.fitLevel}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Based on skills, experience, projects, and resume keywords
            </span>
          </div>

          <div className="role-fit-grid">
            <div>
              <h4 className="mini-section-title">Why this fits</h4>
              {roleFit.reasons.map((reason, i) => (
                <div key={i} className="fit-reason">
                  <span>✓</span>
                  <p>{reason}</p>
                </div>
              ))}
            </div>

            <div>
              <h4 className="mini-section-title">Best matching roles</h4>
              <div className="role-match-list">
                {roleFit.roleMatches.map(match => (
                  <div key={match.role} className="role-match-row">
                    <div>
                      <strong>{match.role}</strong>
                      <p>{match.why}</p>
                    </div>
                    <span>{match.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <h4 className="mini-section-title">How to improve fit</h4>
            <div className="skills-wrap">
              {roleFit.nextSteps.map(step => (
                <span key={step} className="tag tag-warning">{step}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Professional Summary */}
        <div className="card results-grid-wide">
          <h3 className="card-title" style={{ marginBottom: 12 }}>📝 Professional Summary</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}>{analysis?.summary}</p>
          <div style={{ display: 'flex', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
            <div><span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Experience:</span><br/><strong>{analysis?.experience}</strong></div>
            <div><span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Education:</span><br/><strong>{analysis?.education}</strong></div>
          </div>
        </div>

        {/* Skills */}
        <div className="card">
          <h3 className="card-title">🛠️ Detected Skills</h3>
          <div className="skills-wrap">
            {analysis?.skills?.map(skill => (
              <span key={skill} className="tag">{skill}</span>
            ))}
          </div>
        </div>

        {/* Strengths */}
        <div className="card">
          <h3 className="card-title">💪 Key Strengths</h3>
          <div style={{ marginTop: 12 }}>
            {analysis?.strengths?.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                <span style={{ color: 'var(--success)', marginTop: 2 }}>✓</span>
                <span style={{ fontSize: 14 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ATS Keywords */}
        <div className="card">
          <h3 className="card-title">🔑 ATS Keywords to Add</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '8px 0 12px' }}>
            Include these keywords to pass ATS screening
          </p>
          <div className="skills-wrap">
            {analysis?.keywords?.map(kw => (
              <span key={kw} className="tag tag-warning">{kw}</span>
            ))}
          </div>
        </div>

        {/* Improvements */}
        <div className="card results-grid-wide">
          <h3 className="card-title">💡 Improvement Suggestions</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            Follow these recommendations to significantly improve your resume
          </p>
          {analysis?.improvements?.map((tip, i) => (
            <div key={i} className="improvement-item">
              <div className="improvement-num">{i + 1}</div>
              <div style={{ fontSize: 14, lineHeight: 1.6 }}>{tip}</div>
            </div>
          ))}
        </div>

        {/* Job Search Links */}
        <div className="card results-grid-wide">
          <h3 className="card-title" style={{ marginBottom: 6 }}>🔍 Search Jobs Across Platforms</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            Searching for <strong>{analysis?.primaryRole}</strong> jobs on major platforms
          </p>
          <div className="job-links-grid">
            {jobSearchLinks?.map(link => (
              <a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="job-link-card"
              >
                <div className="job-link-icon">
                  {PLATFORM_EMOJIS[link.platform] || '🌐'}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{link.platform}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Find {link.query} jobs →</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <Link to="/upload" className="btn btn-primary" style={{ width: 'auto' }}>Upload New Resume</Link>
        <Link to="/my-resumes" className="btn btn-secondary">View All Resumes</Link>
      </div>
    </div>
  );
}
