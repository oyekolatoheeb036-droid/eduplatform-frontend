import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Alert, CircularProgress, Dialog, DialogTitle, DialogActions } from '@mui/material';
import TimerIcon from '@mui/icons-material/Timer';
import FlagIcon from '@mui/icons-material/Flag';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import ReplayIcon from '@mui/icons-material/Replay';
import { API } from '../config';
import MathText from '../components/MathText';

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
};

const css = `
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
.nf-exam { max-width:860px; display:flex; flex-direction:column; gap:18px; padding-top:18px; }
.nf-btn, .nf-btn.orange, .nf-btn:hover { animation:none; }
.nf-btn:disabled { opacity:.45; cursor:default; }
.nf-panel { background:#fff; border:1px solid #e6e8f2; border-radius:20px; box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); padding:22px; display:flex; flex-direction:column; gap:16px; overflow-x:auto; }
.nf-bar { position:sticky; top:72px; z-index:5; background:#202973; color:#fff; border-radius:16px; padding:14px 18px; display:flex; justify-content:space-between; align-items:center; font-weight:700; }
.nf-clock { display:flex; align-items:center; gap:8px; font:800 24px 'Bricolage Grotesque',sans-serif; }
.nf-clock.low { color:#ffb4ab; }
.nf-btn.answer { justify-content:flex-start; text-align:left; padding:15px 18px; font-size:17px; }
.nf-btn.answer.on { background:#ed772f; border-color:#ed772f; color:#171a33; box-shadow:0 5px 0 #a94d12; }
.nf-moves { display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; }
.nf-numbers { display:flex; flex-wrap:wrap; gap:12px; }
.nf-numbers .nf-btn { min-width:48px; padding:9px 0; }
.nf-numbers .done { background:#202973; color:#fff; }
.nf-numbers .flag { background:#ffd54f; color:#171a33; }
.nf-numbers .now { outline:4px solid #ed772f; outline-offset:2px; }
.nf-option { padding:10px 12px; border-radius:10px; }
`;

export default function WaecCbtSession() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isJamb = pathname.startsWith('/jamb');
  const base = isJamb ? '/jamb' : '/waec';
  const url = `${API}/api/waec/cbt/${sessionId}`;
  const store = `cbt_pending_${sessionId}`;

  const [data, setData] = useState(null);
  const [results, setResults] = useState(null);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [at, setAt] = useState(0);
  const [left, setLeft] = useState(null);
  const [leaves, setLeaves] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const pending = useRef({ answers: {}, events: [] });
  const sending = useRef(null);
  const endsAt = useRef(0);

  const save = useCallback(() => {
    try { localStorage.setItem(store, JSON.stringify(pending.current)); } catch { /* storage full */ }
  }, [store]);

  const load = useCallback(async () => {
    try {
      const r = await axios.get(url, auth());
      if (r.data.status === 'submitted') {
        const res = await axios.get(`${url}/results`, auth());
        setResults(res.data);
        localStorage.removeItem(store);
        if (document.fullscreenElement) document.exitFullscreen();
      } else {
        pending.current = { answers: {}, events: [], ...read(store) };
        const saved = {};
        r.data.questions.forEach((q) => { saved[q.id] = q.chosen_option; });
        setAnswers({ ...saved, ...pending.current.answers });
        setLeaves(r.data.leave_count);
        endsAt.current = Date.now() + r.data.seconds_left * 1000;
        setLeft(r.data.seconds_left);
        setData(r.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load this practice.');
    }
  }, [url, store]);

  useEffect(() => { load(); }, [load]);

  // Sends anything not yet saved; keeps it if the network is down
  const flush = useCallback(() => {
    if (sending.current) return sending.current;
    const run = async () => {
      const p = pending.current;
      try {
        for (const [qid, key] of Object.entries(p.answers)) {
          await axios.put(`${url}/answer`, { question_id: Number(qid), chosen_option: key }, auth());
          if (p.answers[qid] === key) delete p.answers[qid];
          save();
        }
        while (p.events.length) {
          const r = await axios.post(`${url}/events`, p.events[0], auth());
          p.events.shift();
          save();
          if (r.data.leave_count !== undefined) setLeaves(r.data.leave_count);
          if (r.data.submitted) { await load(); return true; }
        }
        setNotice('');
        return true;
      } catch (err) {
        if (err.response?.status === 409) { await load(); return true; }
        setNotice('Not saved yet. We will keep trying, so do not close this page.');
        return false;
      }
    };
    sending.current = run().finally(() => { sending.current = null; });
    return sending.current;
  }, [url, save, load]);

  const log = useCallback((type, detail) => {
    pending.current.events.push({ type, detail });
    save();
    flush();
  }, [save, flush]);

  const finish = useCallback(async () => {
    setConfirm(false);
    const saved = await flush();
    if (!saved && Date.now() < endsAt.current) {
      setError('No network. Your answers are kept on this device. Try again when you are back online.');
      return;
    }
    try {
      await axios.post(`${url}/submit`, {}, auth());
      setError('');
      await load();
    } catch {
      setError('Could not submit yet. Check your network.');
    }
  }, [url, flush, load]);

  const running = !!data && !results;

  useEffect(() => {
    if (!running) return undefined;
    let ticks = 0;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
      setLeft(s);
      ticks += 1;
      if (ticks % 5 === 0) {
        if (s === 0) finish(); else flush();
      }
    }, 1000);
    window.addEventListener('online', flush);
    return () => { clearInterval(id); window.removeEventListener('online', flush); };
  }, [running, flush, finish]);

  // Lock mode: leaving for longer than the grace time counts once
  useEffect(() => {
    if (!running || !data.lock_enabled) return undefined;
    let since = null;
    let sent = false;
    let type = '';
    let wasFull = !!document.fullscreenElement;
    let lastActive = Date.now();
    let idle = false;

    const report = () => {
      if (since && !sent && Date.now() - since >= data.leave_grace_seconds * 1000) {
        sent = true;
        log(type, navigator.onLine ? '' : 'left while network was down');
      }
    };
    const check = () => {
      if (document.fullscreenElement) wasFull = true;
      const now = document.hidden ? 'tab_hidden'
        : !document.hasFocus() ? 'window_blur'
        : wasFull && !document.fullscreenElement ? 'fullscreen_exit' : '';
      if (now) {
        if (!since) { since = Date.now(); type = now; }
        report();
      } else {
        report();
        since = null;
        sent = false;
      }
      if (!idle && Date.now() - lastActive > 180000) { idle = true; log('inactivity'); }
    };
    const active = () => { lastActive = Date.now(); idle = false; };
    const block = (e) => {
      e.preventDefault();
      log(e.type === 'contextmenu' ? 'right_click' : e.type);
    };
    const offline = () => log('network_lost');

    const timer = setInterval(check, 1000);
    const watch = [
      [document, 'visibilitychange', check], [document, 'fullscreenchange', check],
      [window, 'blur', check], [window, 'focus', check], [window, 'offline', offline],
      [document, 'pointerdown', active], [document, 'keydown', active], [window, 'scroll', active],
      ...['copy', 'cut', 'paste', 'contextmenu'].map((n) => [document, n, block]),
    ];
    watch.forEach(([t, n, f]) => t.addEventListener(n, f));
    return () => {
      clearInterval(timer);
      watch.forEach(([t, n, f]) => t.removeEventListener(n, f));
    };
  }, [running, data, log]);

  const choose = (qid, key) => {
    const value = answers[qid] === key ? null : key;
    setAnswers((a) => ({ ...a, [qid]: value }));
    pending.current.answers[qid] = value;
    save();
    flush();
  };

  const picture = (q) => q.diagram_url && (
    <img src={q.diagram_url} alt="Diagram for this question" style={{ maxWidth: '100%', alignSelf: 'flex-start' }} />
  );

  const page = (children, style) => (
    <div className="nf" style={style}>
      <style>{css}</style>
      <div className="nf-wrap nf-exam">{children}</div>
    </div>
  );

  if (results) {
    return page(
      <>
        <div className="nf-badge" style={{ alignSelf: 'flex-start' }}><CheckCircleIcon fontSize="small" />Your result</div>
        <button className="nf-btn ghost" style={{ alignSelf: 'flex-start', marginBottom: 16, marginRight: 12 }} onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate(`${base}${search}`))}>← Back</button>
        <h1>Score: {results.score} / {results.total}</h1>
        {results.submit_reason === 'time_up' && <Alert severity="info">Submitted because time ran out.</Alert>}
        {results.submit_reason === 'left_page' && <Alert severity="warning">Submitted because you left the page too often.</Alert>}
        <p>Times you left the page (lock mode): {results.leave_count}</p>
        {(() => {
          const stats = {};
          results.questions.forEach((q) => {
            const name = q.topic || 'Other';
            if (!stats[name]) stats[name] = { name, total: 0, correct: 0 };
            stats[name].total += 1;
            if (q.chosen_option === q.correct_option) stats[name].correct += 1;
          });
          const weak = Object.values(stats)
            .filter((t) => t.correct / t.total < 0.5)
            .sort((a, b) => a.correct / a.total - b.correct / b.total);
          return (
            <div className="nf-panel">
              <b>Topics to work on</b>
              {weak.length === 0 && <p>You got at least half right in every topic here.</p>}
              {Object.values(stats)
                .sort((a, b) => a.correct / a.total - b.correct / b.total)
                .map((t) => {
                  const pct = Math.round((t.correct * 100) / t.total);
                  const color = pct < 50 ? '#D32F2F' : pct < 70 ? '#ED772F' : '#2E7D32';
                  return (
                    <div key={t.name} style={{ marginTop: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <span>{t.name}</span>
                        <b style={{ color }}>{t.correct}/{t.total} ({pct}%)</b>
                      </div>
                      <div style={{ height: 10, borderRadius: 5, background: '#E6E8F2', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: pct + '%', background: color }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          );
        })()}
        <button className="nf-btn orange" onClick={() => navigate(`${base}/cbt${search}`)}><ReplayIcon fontSize="small" />New practice</button>
        {results.questions.map((q, i) => (
          <div key={q.id} className="nf-panel">
            <div><b>{i + 1}. </b><MathText>{q.stem}</MathText></div>
            {picture(q)}
            {q.options.map((o, n) => (
              <div key={o.key} className="nf-option" style={{ background: o.key === q.correct_option ? '#e3f4e5' : o.key === q.chosen_option ? '#fdeaea' : '#f7f8fc' }}>
                <b>{'ABCD'[n]}. </b><MathText>{o.text}</MathText>
                {o.key === q.correct_option && <b> (correct answer)</b>}
                {o.key === q.chosen_option && ' (your answer)'}
              </div>
            ))}
            {q.explanation && <div><MathText>{q.explanation}</MathText></div>}
            {q.solution_steps.map((s, n) => (
              <div key={n}><b><MathText>{s.title || ''}</MathText>: </b><MathText>{s.text}</MathText></div>
            ))}
          </div>
        ))}
      </>
    );
  }

  if (!data) {
    return page(error ? <Alert severity="error">{error}</Alert> : <div style={{ textAlign: 'center' }}><CircularProgress /></div>);
  }

  const q = data.questions[at];
  const done = data.questions.filter((x) => answers[x.id]).length;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return page(
    <>
      <div className="nf-bar">
        <span>Question {at + 1} of {data.questions.length}</span>
        <span className={left < 60 ? 'nf-clock low' : 'nf-clock'}><TimerIcon />{clock}</span>
      </div>
      {data.lock_enabled && (
        <Alert severity="warning"
          action={document.documentElement.requestFullscreen && !document.fullscreenElement && (
            <button className="nf-btn ghost" onClick={() => document.documentElement.requestFullscreen()}><FullscreenIcon fontSize="small" />Fullscreen</button>
          )}>
          Lock mode: {leaves} of {data.max_leaves} leaves used. You have {data.leave_grace_seconds} seconds to come back before a leave counts.
        </Alert>
      )}
      {notice && <Alert severity="info">{notice}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <div className="nf-panel">
        <div style={{ fontSize: 19 }}><MathText>{q.stem}</MathText></div>
        {picture(q)}
        {q.options.map((o, n) => (
          <button key={o.key} className={answers[q.id] === o.key ? 'nf-btn ghost answer on' : 'nf-btn ghost answer'}
            aria-pressed={answers[q.id] === o.key} onClick={() => choose(q.id, o.key)}>
            <b>{'ABCD'[n]}.</b><MathText>{o.text}</MathText>
          </button>
        ))}
      </div>

      <div className="nf-moves">
        <button className="nf-btn ghost" disabled={at === 0} onClick={() => setAt(at - 1)}><ArrowBackIcon fontSize="small" />Previous</button>
        <button className="nf-btn ghost" onClick={() => setFlags((f) => ({ ...f, [q.id]: !f[q.id] }))}><FlagIcon fontSize="small" />{flags[q.id] ? 'Remove flag' : 'Flag'}</button>
        <button className="nf-btn" disabled={at === data.questions.length - 1} onClick={() => setAt(at + 1)}>Next<ArrowForwardIcon fontSize="small" /></button>
      </div>

      <div className="nf-panel">
        <p>Answered {done} of {data.questions.length}. Blue means answered and yellow means flagged.</p>
        <div className="nf-numbers">
          {data.questions.map((x, i) => (
            <button key={x.id} aria-label={`Question ${i + 1}`} onClick={() => setAt(i)}
              className={`nf-btn ghost ${flags[x.id] ? 'flag' : answers[x.id] ? 'done' : ''} ${i === at ? 'now' : ''}`}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <button className="nf-btn orange" onClick={() => setConfirm(true)}><CheckCircleIcon fontSize="small" />Submit</button>

      <Dialog open={confirm} onClose={() => setConfirm(false)}>
        <DialogTitle>Submit? You answered {done} of {data.questions.length}.</DialogTitle>
        <DialogActions style={{ padding: '12px 24px 24px', gap: 8 }}>
          <button className="nf-btn ghost" onClick={() => setConfirm(false)}>Go back</button>
          <button className="nf-btn" onClick={finish}>Submit</button>
        </DialogActions>
      </Dialog>
    </>,
    { userSelect: data.lock_enabled ? 'none' : 'auto' }
  );
}