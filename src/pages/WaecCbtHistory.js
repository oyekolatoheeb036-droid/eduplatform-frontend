import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Alert, CircularProgress } from '@mui/material';
import { API } from '../config';
import { css } from './WaecCbt';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const pctOf = (r) => (r.total ? Math.round((r.score * 100) / r.total) : 0);

export default function WaecCbtHistory() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isJamb = pathname.startsWith('/jamb');
  const query = `subject=${encodeURIComponent(new URLSearchParams(search).get('subject') || 'Mathematics')}`;
  const base = isJamb ? '/jamb' : '/waec';
  const board = isJamb ? 'JAMB' : 'WAEC';
  const [rows, setRows] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/api/waec/cbt?board=${board}&${query}`, auth()),
      axios.get(`${API}/api/waec/objective/exams?board=${board}&${query}`, auth()),
    ])
      .then(([h, e]) => {
        setRows(h.data);
        setExams(e.data);
      })
      .catch((err) => setError(err.response?.data?.error || 'Could not load your scores.'))
      .finally(() => setLoading(false));
  }, [board, query]);

  const title = (r) => {
    if (r.mode === 'topic') return (r.topics || []).join(', ');
    const e = exams.find((x) => x.id === r.exam_id);
    return e ? `${e.year} ${e.subject} full paper` : 'Full paper';
  };
  const average = rows.length ? Math.round(rows.reduce((s, r) => s + pctOf(r), 0) / rows.length) : 0;
  const best = rows.length ? Math.max(...rows.map(pctOf)) : 0;

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap nf-narrow">
        <button className="nf-btn ghost" style={{ alignSelf: 'flex-start', marginBottom: 16, marginRight: 12 }} onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(`${base}?${query}`))}>← Back</button>
        <h1>My CBT scores</h1>
        <button className="nf-btn orange" style={{ marginTop: 18 }} onClick={() => navigate(`${base}/cbt?${query}`)}>New practice</button>

        {loading && <div style={{ textAlign: 'center', marginTop: 48 }}><CircularProgress /></div>}
        {error && <Alert severity="error" style={{ marginTop: 20 }}>{error}</Alert>}
        {!loading && !error && rows.length === 0 && <p style={{ marginTop: 24 }}>You have not finished any practice yet.</p>}

        {rows.length > 0 && (
          <div className="nf-stats">
            <div><span className="nf-num">{rows.length}</span> practices</div>
            <div><span className="nf-num">{average}%</span> average</div>
            <div><span className="nf-num">{best}%</span> best</div>
          </div>
        )}

        {rows.map((r) => {
          const pct = pctOf(r);
          const color = pct < 50 ? '#D32F2F' : pct < 70 ? '#ED772F' : '#2E7D32';
          return (
            <div key={r.id} className="nf-panel">
              <h3 className="nf-clamp">{title(r)}</h3>
              <p>{new Date(r.submitted_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              <div className="nf-row">
                <span>{r.score} of {r.total} correct</span>
                <b style={{ color }}>{pct}%</b>
              </div>
              <div style={{ height: 10, borderRadius: 5, background: '#E6E8F2', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: color }} />
              </div>
              <button className="nf-btn ghost" onClick={() => navigate(`${base}/cbt/${r.id}?${query}`)}>View solutions and topics</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
