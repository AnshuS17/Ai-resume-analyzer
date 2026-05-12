import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../context/AuthContext';

export default function UploadResume() {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();
  const navigate = useNavigate();

  const handleFile = (f) => {
    const allowed = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setError('Only PDF, DOC, DOCX, and TXT files are accepted.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB.');
      return;
    }
    setError('');
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate(`/resume/${res.data.resume.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Upload Resume</h1>
        <p className="page-subtitle">Let AI analyze your resume and find the best matching jobs</p>
      </div>

      {uploading ? (
        <div className="card">
          <div className="analyzing-state">
            <div style={{ fontSize: 48, marginBottom: 20 }}>🤖</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 12 }}>
              AI is Analyzing Your Resume
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 30 }}>
              Extracting skills, checking role fit, and generating improvement suggestions...
            </p>
            <div className="analyzing-dots">
              <span /><span /><span />
            </div>
          </div>
        </div>
      ) : (
        <>
          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !file && fileRef.current.click()}
          >
            <input
              type="file"
              ref={fileRef}
              style={{ display: 'none' }}
              accept=".pdf,.doc,.docx,.txt"
              onChange={e => e.target.files[0] && handleFile(e.target.files[0])}
            />

            {file ? (
              <div>
                <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                <div className="upload-title">{file.name}</div>
                <p className="upload-sub">{(file.size / 1024).toFixed(1)} KB · Click to change file</p>
              </div>
            ) : (
              <div>
                <div className="upload-icon">📄</div>
                <div className="upload-title">Drop your resume here</div>
                <p className="upload-sub">or click to browse · PDF, DOC, DOCX, TXT · Max 10MB</p>
              </div>
            )}
          </div>

          {file && (
            <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmit}>
                🚀 Analyze with AI
              </button>
              <button className="btn btn-secondary" onClick={() => setFile(null)}>
                Remove
              </button>
            </div>
          )}

          <div className="card" style={{ marginTop: 24 }}>
            <h3 className="card-title" style={{ marginBottom: 16 }}>What you'll get</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              {[
                { icon: '🎯', title: 'Career Role Fit', desc: 'AI tells you if you fit roles like Web Developer or Software Developer' },
                { icon: '🔍', title: 'Job Board Search', desc: 'Direct links to matching jobs across 8+ platforms' },
                { icon: '💡', title: 'Improvement Tips', desc: 'Actionable suggestions to strengthen your resume' },
                { icon: '📊', title: 'Resume Score', desc: 'Objective scoring based on ATS and HR best practices' },
              ].map(item => (
                <div key={item.title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 24 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.title}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
