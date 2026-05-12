import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../context/AuthContext';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Platform overview and management</p>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Users', value: stats?.totalUsers, icon: '👥', color: 'var(--accent)' },
          { label: 'Active Users', value: stats?.activeUsers, icon: '✅', color: 'var(--success)' },
          { label: 'Total Resumes', value: stats?.totalResumes, icon: '📄', color: '#f59e0b' },
          { label: 'AI Analyzed', value: stats?.analyzedResumes, icon: '🤖', color: '#a78bfa' },
          { label: 'New Users (7d)', value: stats?.recentUsers, icon: '📈', color: '#34d399' },
          { label: 'New Resumes (7d)', value: stats?.recentResumes, icon: '📊', color: '#fb7185' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
            <div className="stat-number" style={{ color: s.color }}>{s.value ?? '—'}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, flexWrap: 'wrap' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link to="/admin/users" className="btn btn-secondary">👥 Manage Users</Link>
            <Link to="/admin/resumes" className="btn btn-secondary">📄 View All Resumes</Link>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 16 }}>Platform Health</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span>User Activation Rate</span>
                <span style={{ fontWeight: 600 }}>
                  {stats?.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0}%
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${stats?.totalUsers > 0 ? (stats.activeUsers / stats.totalUsers) * 100 : 0}%` }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span>Analysis Success Rate</span>
                <span style={{ fontWeight: 600 }}>
                  {stats?.totalResumes > 0 ? Math.round((stats.analyzedResumes / stats.totalResumes) * 100) : 0}%
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${stats?.totalResumes > 0 ? (stats.analyzedResumes / stats.totalResumes) * 100 : 0}%`, background: 'var(--success)' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
