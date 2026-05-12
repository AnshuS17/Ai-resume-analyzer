import React, { useState, useEffect } from 'react';
import { api } from '../context/AuthContext';

export default function AdminResumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/resumes?page=${page}`)
      .then(res => {
        setResumes(res.data.resumes);
        setPagination(res.data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">All Resumes</h1>
        <p className="page-subtitle">Every resume uploaded across the platform</p>
      </div>

      <div className="card">
        <div className="card-header">
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{pagination.total} total resumes</span>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : resumes.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📄</div><div className="empty-title">No resumes yet</div></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>File</th>
                  <th>User</th>
                  <th>Detected Role</th>
                  <th>Score</th>
                  <th>Skills</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {resumes.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 500, maxWidth: 160 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>
                        {r.fileName}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.userId?.username || 'Deleted'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.userId?.email}</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{r.analysis?.primaryRole || '—'}</td>
                    <td>
                      {r.analysis?.score != null
                        ? <span style={{ color: r.analysis.score >= 70 ? 'var(--success)' : r.analysis.score >= 50 ? 'var(--warning)' : 'var(--error)', fontWeight: 600 }}>
                            {r.analysis.score}%
                          </span>
                        : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {r.analysis?.skills?.slice(0, 2).map(s => (
                          <span key={s} className="tag" style={{ fontSize: 11, padding: '2px 8px' }}>{s}</span>
                        ))}
                        {(r.analysis?.skills?.length || 0) > 2 && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>+{r.analysis.skills.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`tag ${r.status === 'completed' ? 'tag-success' : r.status === 'error' ? 'tag-error' : 'tag-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      {new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
