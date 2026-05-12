import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../context/AuthContext';

export default function MyResumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/resume/my-resumes')
      .then(res => setResumes(res.data.resumes))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume and its analysis?')) return;
    try {
      await api.delete(`/resume/${id}`);
      setResumes(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      alert('Failed to delete resume.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 className="page-title">My Resumes</h1>
            <p className="page-subtitle">All your uploaded and analyzed resumes</p>
          </div>
          <Link to="/upload" className="btn btn-primary" style={{ width: 'auto' }}>+ Upload New</Link>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : resumes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <div className="empty-title">No resumes uploaded yet</div>
            <p style={{ marginBottom: 20 }}>Upload your first resume to get AI-powered analysis</p>
            <Link to="/upload" className="btn btn-primary" style={{ width: 'auto' }}>Upload Resume</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Primary Role</th>
                  <th>Skills Detected</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resumes.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 500, maxWidth: 180 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.fileName}
                      </div>
                    </td>
                    <td>{r.analysis?.primaryRole || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {r.analysis?.skills?.slice(0, 3).map(s => (
                          <span key={s} className="tag" style={{ fontSize: 11, padding: '2px 8px' }}>{s}</span>
                        ))}
                        {(r.analysis?.skills?.length || 0) > 3 && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>+{r.analysis.skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {r.analysis?.score != null
                        ? <span style={{ color: r.analysis.score >= 70 ? 'var(--success)' : r.analysis.score >= 50 ? 'var(--warning)' : 'var(--error)', fontWeight: 600 }}>
                            {r.analysis.score}%
                          </span>
                        : '—'}
                    </td>
                    <td>
                      <span className={`tag ${r.status === 'completed' ? 'tag-success' : r.status === 'error' ? 'tag-error' : 'tag-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {r.status === 'completed' && (
                          <Link to={`/resume/${r._id}`} className="btn btn-secondary btn-sm">View</Link>
                        )}
                        <button onClick={() => handleDelete(r._id)} className="btn btn-danger btn-sm">Delete</button>
                      </div>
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
