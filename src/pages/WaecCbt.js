import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Alert, CircularProgress } from '@mui/material';
import ComputerIcon from '@mui/icons-material/Computer';
import DescriptionIcon from '@mui/icons-material/Description';
import CategoryIcon from '@mui/icons-material/Category';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckIcon from '@mui/icons-material/Check';
import { API } from '../config';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const BASE = `${API}/api/waec/cbt`;

export const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap');
.nf { background:#f7f8fc; min-height:100vh; color:#171a33; font-family:'Figtree',sans-serif; }
.nf-wrap { max-width:1120px; margin:0 auto; padding:32px 20px 56px; }
.nf h1, .nf h2, .nf h3, .nf .nf-num { font-family:'Bricolage Grotesque',sans-serif; margin:0; }
.nf h1 { font-size:clamp(30px,4vw,44px); line-height:1.1; }
.nf h2 { font-size:25px; }
.nf h3 { font-size:19px; }
.nf p { margin:0; line-height:1.55; color:#575c78; }
.nf-top { display:grid; grid-template-columns:1.1fr 1fr; gap:24px; align-items:center; }
.nf-next { background:#202973; border-radius:24px; padding:28px; }
.nf-next h2, .nf-next p { color:#fff; }
.nf-next p { margin:8px 0 20px; }
.nf-badge { display:inline-flex; align-items:center; gap:8px; background:#fdf3e2; color:#202973; font-weight:700; border-radius:999px; padding:7px 16px; margin-bottom:16px; }
.nf h2 { display:flex; align-items:center; gap:10px; }
.nf-stat { display:flex; align-items:center; gap:10px; }
.nf-stat svg { font-size:30px; color:#ed772f; }
.nf-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; font:700 15px 'Figtree',sans-serif; border:2px solid #202973; background:#202973; color:#fff; border-radius:12px; padding:11px 20px; cursor:pointer; }
.nf-btn.orange { background:#ed772f; border-color:#ed772f; color:#171a33; }
.nf-btn.ghost { background:transparent; color:#202973; }
.nf-btn:focus-visible { outline:3px solid #ed772f; outline-offset:3px; }
.nf-stats { display:flex; flex-wrap:wrap; gap:12px 44px; margin:28px 0 40px; padding:18px 0; border-top:1px solid #dfe2ef; border-bottom:1px solid #dfe2ef; }
.nf-num { font-size:28px; font-weight:800; color:#202973; }
.nf-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin:40px 0 18px; }
.nf-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr)); gap:22px; }
.nf-card { background:#fff; border:1px solid #e6e8f2; border-radius:20px; overflow:hidden; display:flex; flex-direction:column; }
.nf-art { height:112px; background:#fdf3e2; display:flex; align-items:center; justify-content:center; font:800 40px 'Bricolage Grotesque',sans-serif; color:#202973; }
.nf-body { padding:20px; display:flex; flex-direction:column; gap:14px; flex:1; }
.nf-clamp { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.nf-progress { display:flex; align-items:center; gap:12px; margin-top:auto; font-weight:600; }
.nf-ring { width:52px; height:52px; border-radius:50%; display:flex; align-items:center; justify-content:center; }
.nf-ring span { width:40px; height:40px; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; }
.nf-row { display:flex; justify-content:space-between; gap:12px; }
/* 3D depth and motion */
.nf-btn { box-shadow:0 5px 0 #11173f, 0 10px 18px rgba(32,41,115,.25); transition:transform .12s, box-shadow .12s; }
.nf-btn.orange { box-shadow:0 5px 0 #a94d12, 0 12px 22px rgba(0,0,0,.3); animation:nf-bounce 2.4s ease-in-out infinite; }
.nf-btn.ghost { background:#fff; box-shadow:0 5px 0 #202973, 0 10px 18px rgba(32,41,115,.15); }
.nf-btn:hover { animation:nf-bounce .6s ease; }
.nf-btn:active { animation:none; transform:translateY(5px); box-shadow:0 0 0 transparent; }
.nf-next { box-shadow:0 8px 0 #121848, 0 22px 36px rgba(32,41,115,.28); }
.nf-card { box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); transition:transform .2s, box-shadow .2s; }
.nf-card:hover { transform:translateY(-6px); box-shadow:0 10px 0 #d2d6ea, 0 24px 36px rgba(32,41,115,.16); }
@keyframes nf-bounce { 0%,60%,100% { transform:translateY(0); } 70% { transform:translateY(-8px); } 80% { transform:translateY(0); } 90% { transform:translateY(-4px); } }
@media (prefers-reduced-motion:reduce) { .nf *, .nf-btn:hover { animation:none !important; transition:none !important; } }
@media (max-width:760px) { .nf-top { grid-template-columns:1fr; } }
.nf-narrow { max-width:680px; }
.nf-panel { background:#fff; border:1px solid #e6e8f2; border-radius:20px; box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); padding:22px; margin-top:26px; display:flex; flex-direction:column; gap:18px; }
.nf-choices { display:flex; flex-wrap:wrap; gap:14px; }
.nf-topics { max-height:240px; overflow-y:auto; padding:6px 4px 12px; }
.nf-btn.ghost.on { background:#ed772f; border-color:#ed772f; color:#171a33; box-shadow:0 5px 0 #a94d12; }
.nf-btn:disabled { opacity:.5; animation:none; cursor:default; }
.nf-field { display:flex; flex-direction:column; gap:6px; font-weight:700; }
.nf-field input, .nf-field select { font:400 16px 'Figtree',sans-serif; padding:13px; border:2px solid #dfe2ef; border-radius:12px; background:#fff; min-width:0; }
.nf-field input:focus, .nf-field select:focus { outline:0; border-color:#ed772f; }
.nf-field small { font-weight:400; color:#575c78; }
.nf-check { display:flex; align-items:center; gap:10px; font-weight:700; }
.nf-check input { width:22px; height:22px; accent-color:#ed772f; }
`;

export default function WaecCbt() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isJamb = pathname.startsWith('/jamb');
  const subject = new URLSearchParams(search).get('subject') || 'Mathematics';
  const query = `subject=${encodeURIComponent(subject)}`;
  const board = isJamb ? 'JAMB' : 'WAEC';
  const base = isJamb ? '/jamb' : '/waec';
  const [mode, setMode] = useState('paper');
  const [exams, setExams] = useState([]);
  const [topics, setTopics] = useState([]);
  const [examId, setExamId] = useState('');
  const [picked, setPicked] = useState([]);
  const [find, setFind] = useState('');
  const [count, setCount] = useState('20');
  const [minutes, setMinutes] = useState('');
  const [lock, setLock] = useState(false);
  const [maxLeaves, setMaxLeaves] = useState('3');
  const [grace, setGrace] = useState('10');
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/api/waec/objective/exams?board=${board}&${query}`, auth()),
      axios.get(`${BASE}/topics?board=${board}&${query}`, auth()),
      axios.get(`${BASE}/active?board=${board}`, auth()),
    ])
      .then(([e, t, a]) => {
        setExams(e.data);
        setTopics(t.data);
        setActive(a.data.session_id);
        if (e.data.length) setExamId(e.data[0].id);
      })
      .catch((err) => setError(err.response?.data?.error || 'Could not load CBT practice.'))
      .finally(() => setLoading(false));
  }, [board, query]);

  const available = mode === 'paper'
    ? exams.find((e) => e.id === examId)?.question_count || 0
    : topics.filter((t) => picked.includes(t.topic)).reduce((s, t) => s + t.question_count, 0);
  const total = mode === 'paper' ? available : Math.min(Number(count) || 20, available, 100);
  const suggested = Math.min(Math.ceil(total * 1.5), 180);

  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      const body = {
        mode,
        board,
        subject,
        minutes: Number(minutes) || suggested,
        lock_enabled: lock,
        max_leaves: Number(maxLeaves),
        leave_grace_seconds: Number(grace),
        ...(mode === 'paper' ? { exam_id: examId } : { topics: picked, count: total }),
      };
      const r = await axios.post(BASE, body, auth());
      navigate(`${base}/cbt/${r.data.session_id}?${query}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start.');
      setBusy(false);
    }
  };

  const tab = (value) => (mode === value ? 'nf-btn ghost on' : 'nf-btn ghost');

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap nf-narrow">
        <button className="nf-btn ghost" style={{ alignSelf: 'flex-start', marginBottom: 16, marginRight: 12 }} onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(`${base}?${query}`))}>← Back</button>
        <div className="nf-badge"><ComputerIcon fontSize="small" />{board} {subject} CBT</div>
        <h1>CBT practice</h1>
        <button className="nf-btn ghost" style={{ marginTop: 14 }} onClick={() => navigate(`${base}/cbt/history?${query}`)}>My scores</button>
        <p style={{ marginTop: 12 }}>Practise under exam conditions with a timer, just like the real thing.</p>

        {loading ? (
          <div style={{ textAlign: 'center', marginTop: 48 }}><CircularProgress /></div>
        ) : (
          <>
            {error && <Alert severity="error" style={{ marginTop: 20 }}>{error}</Alert>}
            {active && (
              <div className="nf-panel">
                <p>You have an unfinished practice.</p>
                <button className="nf-btn" onClick={() => navigate(`${base}/cbt/${active}?${query}`)}><PlayArrowIcon fontSize="small" />Continue</button>
              </div>
            )}

            <div className="nf-panel">
              <div className="nf-choices">
                <button className={tab('paper')} aria-pressed={mode === 'paper'} onClick={() => setMode('paper')}><DescriptionIcon fontSize="small" />Full paper</button>
                <button className={tab('topic')} aria-pressed={mode === 'topic'} onClick={() => setMode('topic')}><CategoryIcon fontSize="small" />By topic</button>
              </div>

              {mode === 'paper' ? (
                <label className="nf-field">Paper
                  <select value={examId} onChange={(e) => setExamId(Number(e.target.value))}>
                    {exams.map((e) => (
                      <option key={e.id} value={e.id}>{e.year} {e.subject} ({e.question_count} questions)</option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <label className="nf-field">Search topics
                    <input value={find} onChange={(e) => setFind(e.target.value)} />
                  </label>
                  <div className="nf-choices nf-topics">
                    {topics.filter((t) => t.topic.toLowerCase().includes(find.toLowerCase())).map((t) => {
                      const on = picked.includes(t.topic);
                      return (
                        <button key={t.topic} className={on ? 'nf-btn ghost on' : 'nf-btn ghost'} aria-pressed={on} onClick={() => toggle(t.topic)}>
                          {on && <CheckIcon fontSize="small" />}{t.topic} ({t.question_count})
                        </button>
                      );
                    })}
                  </div>
                  <label className="nf-field">Number of questions
                    <input type="number" value={count} onChange={(e) => setCount(e.target.value)} />
                  </label>
                </>
              )}

              <label className="nf-field">Time in minutes
                <input type="number" value={minutes} placeholder={String(suggested)} onChange={(e) => setMinutes(e.target.value)} />
                <small>{total} questions. Leave empty for {suggested} minutes.</small>
              </label>

              <label className="nf-check">
                <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
                Lock mode: submit if I keep leaving the page
              </label>
              {lock && (
                <>
                  <label className="nf-field">Submit on leave number
                    <select value={maxLeaves} onChange={(e) => setMaxLeaves(e.target.value)}>
                      {['1', '2', '3', '5'].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </label>
                  <label className="nf-field">Seconds away before it counts as a leave
                    <select value={grace} onChange={(e) => setGrace(e.target.value)}>
                      {['5', '10', '15', '30'].map((n) => <option key={n} value={n}>{n} seconds</option>)}
                    </select>
                  </label>
                </>
              )}

              <button className="nf-btn orange" disabled={busy || !total} onClick={start}>
                <PlayArrowIcon fontSize="small" />{busy ? 'Starting...' : 'Start practice'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}