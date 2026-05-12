import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../context/AuthContext';

export default function UserDashboard() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/resume/my-resumes')
      .then(res => setResumes(res.data.resumes))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const completed = resumes.filter(r => r.status === 'completed').length;
  const avgScore = completed > 0
    ? Math.round(resumes.filter(r => r.status === 'completed').reduce((s, r) => s + (r.analysis?.score || 0), 0) / completed)
    : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome, {user?.username} 👋</h1>
        <p className="page-subtitle">Your AI-powered resume analysis hub</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{resumes.length}</div>
          <div className="stat-label">Resumes Uploaded</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{completed}</div>
          <div className="stat-label">Analyzed</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: avgScore >= 70 ? 'var(--success)' : avgScore >= 50 ? 'var(--warning)' : 'var(--error)' }}>
            {avgScore > 0 ? `${avgScore}%` : '—'}
          </div>
          <div className="stat-label">Avg. Score</div>
        </div>
      </div>

      {/* Quick upload CTA */}
      <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, rgba(108,99,255,0.1) 0%, rgba(255,101,132,0.05) 100%)', borderColor: 'rgba(108,99,255,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
              🚀 Analyze Your Resume
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              Upload your resume and get instant AI analysis, job role detection, and improvement suggestions.
            </p>
          </div>
          <Link to="/upload" className="btn btn-primary" style={{ width: 'auto' }}>Upload Resume →</Link>
        </div>
      </div>

      {/* Recent resumes */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Resumes</h2>
          <Link to="/my-resumes" className="btn btn-secondary btn-sm">View All</Link>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : resumes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <div className="empty-title">No resumes yet</div>
            <p>Upload your first resume to get started</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Primary Role</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {resumes.slice(0, 5).map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 500 }}>{r.fileName}</td>
                    <td>{r.analysis?.primaryRole || '—'}</td>
                    <td>
                      {r.analysis?.score != null
                        ? <span style={{ color: r.analysis.score >= 70 ? 'var(--success)' : r.analysis.score >= 50 ? 'var(--warning)' : 'var(--error)', fontWeight: 600 }}>{r.analysis.score}%</span>
                        : '—'}
                    </td>
                    <td>
                      <span className={`tag ${r.status === 'completed' ? 'tag-success' : r.status === 'error' ? 'tag-error' : 'tag-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      {r.status === 'completed' && (
                        <Link to={`/resume/${r._id}`} className="btn btn-secondary btn-sm">View</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
