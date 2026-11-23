import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Alert, Box, Button, Card, Chip, Snackbar, TextField, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

const primaryBtn = { backgroundColor: '#ff6f00', color: '#fff', borderRadius: '12px', px: 3, textTransform: 'none', fontWeight: 700, boxShadow: '0 4px 0 #B45309, 0 8px 16px rgba(255,111,0,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease', '&:hover': { backgroundColor: '#F59E0B', transform: 'translateY(-2px)' }, '&:active': { transform: 'translateY(3px)', boxShadow: '0 1px 0 #B45309' }, '&.Mui-disabled': { backgroundColor: '#E4E7F2', color: '#9aa0b8', boxShadow: 'none' } };
const cardStyle = { borderRadius: '20px', padding: '24px', marginBottom: '22px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', background: '#fff', boxShadow: '0 1px 2px rgba(26,35,126,0.06), 0 6px 16px rgba(26,35,126,0.08), 0 16px 32px rgba(26,35,126,0.06)' };
const liftStyle = { transition: 'transform 0.25s ease, box-shadow 0.25s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 2px 4px rgba(26,35,126,0.08), 0 12px 24px rgba(26,35,126,0.12), 0 24px 48px rgba(26,35,126,0.10)' } };

// Options may arrive as an object {A:..,B:..} or as an array
const optList = (o) => {
  if (Array.isArray(o)) return o.map((t, i) => [String.fromCharCode(65 + i), t]);
  return Object.entries(o || {}).sort(([a], [b]) => a.localeCompare(b));
};
const optText = (t) => (typeof t === 'string' ? t : JSON.stringify(t));
const mmss = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
const when = (v) => new Date(v).toLocaleString();

function SchoolExamsStudent() {
  const isMobile = useMediaQuery('(max-width:600px)');
  const fontStyle = { fontFamily: "'Space Grotesk', sans-serif" };
  const bodyFont = { fontFamily: "'Inter', sans-serif" };
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const errText = (err) => err.response?.data?.error || 'Something went wrong.';

  const [view, setView] = useState('list');
  const [exams, setExams] = useState([]);
  const [code, setCode] = useState('');
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const deadlineRef = useRef(0);
  const finishingRef = useRef(false);
  const warnedRef = useRef(false);
  const [showWarn, setShowWarn] = useState(false);
  const pendingRef = useRef({});
  const flushingRef = useRef(null);
  const [pendingCount, setPendingCount] = useState(0);
  const lock = !!(attempt && attempt.exam && attempt.exam.lock_enabled);
  const eventsRef = useRef([]);
  const sendingEventsRef = useRef(false);
  const awayRef = useRef(null);
  const eventSeqRef = useRef(0);
  const [leavesUsed, setLeavesUsed] = useState(0);
  const [leaveNote, setLeaveNote] = useState('');

  const show = (type, text) => { setMessageType(type); setMessage(text); };

  const loadList = () => {
    axios.get(`${API}/api/school-attempts/exams`, auth())
      .then(res => setExams(res.data))
      .catch(err => show('error', errText(err)));
  };
  useEffect(() => { loadList(); }, []);

  const find = () => {
    setMessage('');
    axios.post(`${API}/api/school-attempts/find`, { join_code: code }, auth())
      .then(res => {
        setExams(prev => prev.some(e => e.id === res.data.id) ? prev : [res.data, ...prev]);
        show('success', 'Exam found: ' + res.data.title);
        setCode('');
      })
      .catch(err => show('error', errText(err)));
  };

  const openAttempt = (data) => {
    finishingRef.current = false;
    warnedRef.current = false;
    pendingRef.current = {};
    setPendingCount(0);
    setShowWarn(false);
    setLeavesUsed(data.exam && data.exam.leaves_used ? data.exam.leaves_used : 0);
    setLeaveNote('');
    eventsRef.current = [];
    awayRef.current = null;
    deadlineRef.current = Date.now() + data.seconds_left * 1000;
    setAttempt(data);
    setAnswers(data.answers || {});
    setLeft(data.seconds_left);
    setView('attempt');
    window.scrollTo(0, 0);
  };

  const start = (examId) => {
    setMessage('');
    setBusy(true);
    axios.post(`${API}/api/school-attempts/${examId}/start`, {}, auth())
      .then(res => openAttempt(res.data))
      .catch(err => show('error', errText(err)))
      .finally(() => setBusy(false));
  };

  const loadResult = (attemptId) => {
    axios.get(`${API}/api/school-attempts/${attemptId}/result`, auth())
      .then(res => { setResult(res.data); setView('result'); window.scrollTo(0, 0); loadList(); })
      .catch(err => show('error', errText(err)));
  };

  const submit = (auto) => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    const id = attempt.attempt.id;
    setBusy(true);
    flushAnswers().then(() => axios.post(`${API}/api/school-attempts/${id}/submit`, {}, auth()))
      .then(() => loadResult(id))
      .catch(err => {
        const status = err.response?.status;
        // 400 = time is up (server closed it), 409 = already finished: both mean look at the result
        if (status === 400 || status === 409) { loadResult(id); }
        else { finishingRef.current = false; show('error', errText(err)); }
      })
      .finally(() => setBusy(false));
    if (auto) show('error', 'Time is up. Submitting your answers.');
  };

  // Countdown from the server's deadline
  useEffect(() => {
    if (view !== 'attempt') return undefined;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setLeft(s);
      if (s > 0 && s <= 60 && !warnedRef.current) { warnedRef.current = true; setShowWarn(true); }
      if (s === 0) submit(true);
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [view, attempt]);

  // Answers waiting to be saved. A failed save never wipes the answer: it stays on screen and is retried.
  const flushAnswers = () => {
    if (flushingRef.current) return flushingRef.current;
    if (!attempt) return Promise.resolve();
    const attemptId = attempt.attempt.id;
    const p = (async () => {
      for (;;) {
        const qid = Object.keys(pendingRef.current)[0];
        if (!qid) break;
        const { opt, previous } = pendingRef.current[qid];
        try {
          await axios.put(`${API}/api/school-attempts/${attemptId}/answers`, { exam_question_id: Number(qid), chosen_option: opt }, auth());
          if (pendingRef.current[qid] && pendingRef.current[qid].opt === opt) delete pendingRef.current[qid];
        } catch (err) {
          const st = err.response && err.response.status;
          if (st === 400 && /Time is up/.test(errText(err))) { pendingRef.current = {}; loadResult(attemptId); return; }
          if (!st || st >= 500 || st === 429 || st === 408) break; // no network or server trouble: keep and retry later
          delete pendingRef.current[qid];
          setAnswers(prev => ({ ...prev, [Number(qid)]: previous }));
          show('error', 'Answer not saved: ' + errText(err));
        }
      }
    })().finally(() => { flushingRef.current = null; setPendingCount(Object.keys(pendingRef.current).length); });
    flushingRef.current = p;
    return p;
  };

  useEffect(() => {
    if (view !== 'attempt') return undefined;
    const t = setInterval(() => { if (Object.keys(pendingRef.current).length) flushAnswers(); }, 4000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [view, attempt]);

  const choose = (q, opt) => {
    const qid = q.exam_question_id;
    const waiting = pendingRef.current[qid];
    pendingRef.current[qid] = { opt, previous: waiting ? waiting.previous : answers[qid] };
    setAnswers(prev => ({ ...prev, [qid]: opt }));
    setPendingCount(Object.keys(pendingRef.current).length);
    flushAnswers();
  };

  // ---------- Exam lock: events and leave tracking ----------
  const queueEvent = (ev) => {
    if (!lock) return;
    eventSeqRef.current += 1;
    eventsRef.current.push({
      client_event_id: 'e' + Date.now().toString(36) + eventSeqRef.current.toString(36),
      client_at: new Date().toISOString(),
      offline: typeof navigator !== 'undefined' && navigator.onLine === false,
      ...ev
    });
  };

  const flushEvents = async () => {
    if (!lock || !attempt || sendingEventsRef.current || eventsRef.current.length === 0) return;
    sendingEventsRef.current = true;
    // Waiting answers must reach the server before any event, so an auto-submit can never beat an answer
    await flushAnswers();
    if (Object.keys(pendingRef.current).length > 0) { sendingEventsRef.current = false; return; }
    const attemptId = attempt.attempt.id;
    const batch = eventsRef.current.slice(0, 50);
    try {
      const res = await axios.post(`${API}/api/school-attempts/${attemptId}/events`, { events: batch }, auth());
      eventsRef.current = eventsRef.current.slice(batch.length);
      const d = res.data || {};
      if (typeof d.leaves_used === 'number') setLeavesUsed(d.leaves_used);
      if (d.auto_submitted) {
        eventsRef.current = [];
        finishingRef.current = true;
        show('error', 'You left the exam too many times, so it was submitted automatically.');
        loadResult(attemptId);
      }
    } catch (err) {
      const st = err.response && err.response.status;
      if (st === 409) {
        eventsRef.current = [];
        finishingRef.current = true;
        loadResult(attemptId);
      } else if (st && st >= 400 && st < 500 && st !== 408 && st !== 429) {
        eventsRef.current = eventsRef.current.slice(batch.length);
      }
    } finally {
      sendingEventsRef.current = false;
    }
  };

  useEffect(() => {
    if (view !== 'attempt' || !lock) return undefined;
    const begin = (type) => {
      if (!awayRef.current) awayRef.current = { start: Date.now(), type, marked: false };
      else if (type === 'tab_hidden') awayRef.current.type = 'tab_hidden';
    };
    const end = () => {
      const a = awayRef.current;
      if (!a) return;
      awayRef.current = null;
      const secs = Math.max(0, Math.round((Date.now() - a.start) / 1000));
      queueEvent({ event_type: a.type, duration_seconds: secs });
      const grace = attempt.exam.leave_grace_seconds;
      setLeaveNote(secs >= grace
        ? 'You left the exam page for ' + secs + ' seconds. This counted as a leave.'
        : 'You left the exam page for ' + secs + ' seconds. This was not counted.');
      flushEvents();
    };
    const onVisibility = () => { if (document.hidden) begin('tab_hidden'); else end(); };
    const onBlur = () => begin('window_blur');
    const onFocus = () => { if (!document.hidden) end(); };
    const tick = setInterval(() => {
      const a = awayRef.current;
      if (a && !a.marked && Date.now() - a.start >= 30000) {
        a.marked = true;
        queueEvent({ event_type: 'inactive', duration_seconds: 30, note: 'still away after 30 seconds' });
      }
      if (eventsRef.current.length > 0) flushEvents();
    }, 5000);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', flushEvents);
    return () => {
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', flushEvents);
    };
    // eslint-disable-next-line
  }, [view, attempt, lock]);

  // ---------- Exam lock: no activity for 3 minutes (log only, never counts) ----------
  useEffect(() => {
    if (view !== 'attempt' || !lock) return undefined;
    const LIMIT = 180000;
    let last = Date.now();
    let marked = false;
    const touch = () => { last = Date.now(); marked = false; };
    const names = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'wheel'];
    names.forEach(n => document.addEventListener(n, touch, true));
    window.addEventListener('scroll', touch, true);
    window.addEventListener('focus', touch);
    document.addEventListener('visibilitychange', touch);
    const t = setInterval(() => {
      if (document.hidden || awayRef.current || marked) return;
      if (Date.now() - last >= LIMIT) {
        marked = true;
        queueEvent({ event_type: 'inactive', duration_seconds: Math.round(LIMIT / 1000), note: 'no activity for 3 minutes' });
      }
    }, 5000);
    return () => {
      clearInterval(t);
      names.forEach(n => document.removeEventListener(n, touch, true));
      window.removeEventListener('scroll', touch, true);
      window.removeEventListener('focus', touch);
      document.removeEventListener('visibilitychange', touch);
    };
    // eslint-disable-next-line
  }, [view, attempt, lock]);

  // ---------- Exam lock: blocked actions and network log ----------
  useEffect(() => {
    if (view !== 'attempt' || !lock) return undefined;
    const last = {};
    const log = (type) => {
      const now = Date.now();
      if (last[type] && now - last[type] < 2000) return;
      last[type] = now;
      queueEvent({ event_type: type });
    };
    const stop = (type) => (e) => { e.preventDefault(); log(type); };
    const onCopy = stop('copy');
    const onCut = stop('cut');
    const onPaste = stop('paste');
    const onMenu = stop('right_click');
    const onSelect = (e) => e.preventDefault();
    const onOffline = () => queueEvent({ event_type: 'network_lost' });
    const onOnline = () => { queueEvent({ event_type: 'network_back' }); flushEvents(); };
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCut);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onMenu);
    document.addEventListener('selectstart', onSelect);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCut);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onMenu);
      document.removeEventListener('selectstart', onSelect);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
    // eslint-disable-next-line
  }, [view, attempt, lock]);

  const confirmSubmit = () => {
    const total = attempt.questions.length;
    const done = Object.values(answers).filter(Boolean).length;
    if (window.confirm(`You answered ${done} of ${total}. Submit now?`)) submit(false);
  };

  const wrap = { padding: isMobile ? '16px' : '32px max(32px, calc((100% - 900px) / 2))', background: '#F4F6FC', minHeight: '100vh', ...bodyFont };
  const hero = (title, sub, backPill) => (<Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '24px', mb: 3.5, p: isMobile ? '24px 20px' : '36px 44px', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a237e 55%, #1E2A78 100%)', boxShadow: '0 4px 8px rgba(10,10,10,0.15), 0 16px 32px rgba(26,35,126,0.25), 0 32px 64px rgba(26,35,126,0.18)' }}><Box sx={{ position: 'absolute', right: '-30px', top: '-40px', width: '200px', height: '230px', background: '#ff6f00', opacity: 0.92, clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} /><Box sx={{ position: 'absolute', right: '130px', bottom: '-50px', width: '110px', height: '126px', background: 'rgba(255,255,255,0.10)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />{backPill}<Typography sx={{ position: 'relative', color: '#fff', fontWeight: 800, fontSize: isMobile ? '32px' : '42px', lineHeight: 1.1, ...fontStyle }}>{title}</Typography><Typography sx={{ position: 'relative', color: '#E4E7F2', fontSize: isMobile ? '14px' : '16px', mt: 1.25, ...bodyFont }}>{sub}</Typography></Box>);

  // ---------- ATTEMPT ----------
  if (view === 'attempt' && attempt) {
    const total = attempt.questions.length;
    const done = Object.values(answers).filter(Boolean).length;
    return (
      <Box sx={wrap}>
        <Box sx={{ background: '#fff', borderRadius: '20px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', p: isMobile ? '16px' : '20px 28px', mb: 2, display: 'flex', alignItems: 'center', gap: isMobile ? 1.5 : 2.5, boxShadow: '0 6px 16px rgba(26,35,126,0.08)' }}>
          {attempt.exam.school_logo_url ? (
            <img src={attempt.exam.school_logo_url} alt="School logo" style={{ height: isMobile ? 56 : 80, width: isMobile ? 56 : 80, objectFit: 'contain', flexShrink: 0 }} />
          ) : (
            <Box sx={{ width: isMobile ? 56 : 80, height: isMobile ? 56 : 80, borderRadius: '50%', background: '#1a237e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ...fontStyle, fontWeight: 800, fontSize: isMobile ? '24px' : '34px' }}>{(attempt.exam.school_name || '?').trim().charAt(0).toUpperCase()}</Box>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ ...fontStyle, fontWeight: 800, color: '#1a237e', textTransform: 'uppercase', letterSpacing: isMobile ? '0.5px' : '1.5px', fontSize: isMobile ? '18px' : '28px', lineHeight: 1.2 }}>{attempt.exam.school_name}</Typography>
            <Typography sx={{ ...bodyFont, color: '#666', fontSize: isMobile ? '13px' : '15px', mt: 0.5 }}>{attempt.exam.title} · Computer-Based Test</Typography>
          </Box>
        </Box>
        <Box sx={{ position: 'sticky', top: 0, zIndex: 5, background: '#1a237e', color: '#fff', borderRadius: '12px', padding: '10px 16px', mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ ...fontStyle, fontWeight: 700 }}>{attempt.exam.title}</Typography>
          <Typography sx={{ ...fontStyle, fontWeight: 700, color: left <= 60 ? '#ffab40' : '#fff' }}>{mmss(left)}</Typography>
        </Box>
        {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
        <Snackbar open={showWarn && left > 0} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
          <Alert severity="warning" variant="filled" onClose={() => setShowWarn(false)}>1 minute left. Your answers save as you click, and the exam submits automatically when the timer reaches 00:00.</Alert>
        </Snackbar>
        {lock && <Alert severity={leavesUsed >= attempt.exam.max_leaves - 1 ? 'warning' : 'info'} sx={{ mb: 2 }}>Exam lock is on. Leaves used: {leavesUsed} of {attempt.exam.max_leaves}. Leaving this page for {attempt.exam.leave_grace_seconds} seconds or more counts as a leave. At the limit the exam is submitted automatically.</Alert>}
        {leaveNote && <Alert severity="warning" onClose={() => setLeaveNote('')} sx={{ mb: 2 }}>{leaveNote}</Alert>}
        <Typography variant="body2" sx={{ mb: 2 }}>Answered {done} of {total}. Your choices save as you click.</Typography>
        {pendingCount > 0 && <Typography variant="body2" sx={{ mb: 2, color: '#c62828', fontWeight: 600 }}>{pendingCount} answer(s) not saved yet. Retrying. Stay on this page.</Typography>}
        {attempt.questions.map((q, i) => (
          <Card key={q.exam_question_id} sx={cardStyle}>
            <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Question {i + 1}</Typography>
            <Box sx={{ mb: 1.5 }}><MathText>{q.stem}</MathText></Box>
            {q.diagram_url && <img src={q.diagram_url} alt="diagram" style={{ maxWidth: '100%', marginBottom: 12 }} />}
            {optList(q.options).map(([k, t]) => {
              const picked = answers[q.exam_question_id] === k;
              return (
                <Box key={k} onClick={() => choose(q, k)}
                  sx={{ cursor: 'pointer', border: '1px solid ' + (picked ? '#1a237e' : '#ccc'), background: picked ? '#e8eaf6' : '#fff', borderRadius: '10px', padding: '8px 12px', mb: 1 }}>
                  <b>{k}.</b> <MathText>{optText(t)}</MathText>
                </Box>
              );
            })}
          </Card>
        ))}
        <Button sx={primaryBtn} disabled={busy} onClick={confirmSubmit}>Submit exam</Button>
      </Box>
    );
  }

  // ---------- RESULT ----------
  if (view === 'result' && result) {
    return (
      <Box sx={wrap}>
      {hero('Result', 'Your score and a review of your answers.', <Button size="small" onClick={() => { setView('list'); setResult(null); setMessage(''); }} sx={{ position: 'relative', textTransform: 'none', color: '#E4E7F2', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '10px', px: 1.75, mb: 1.5, ...bodyFont, '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.12)' } }}>&larr; Back to my exams</Button>)}
        {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
        <Card sx={cardStyle}>
          <Typography sx={{ ...fontStyle, fontWeight: 700 }}>{result.exam.title}</Typography>
          <Typography variant="body2">{result.exam.school_name}, attempt {result.attempt.attempt_no}, {result.attempt.status}</Typography>
          <Typography variant="h5" sx={{ ...fontStyle, fontWeight: 700, mt: 1 }}>{result.score} / {result.total}{result.percentage !== null ? ` (${result.percentage}%)` : ''}</Typography>
          {!result.can_review && <Typography variant="body2" sx={{ mt: 1 }}>Answers are shown after the exam closes{result.review_available_at ? ' (' + when(result.review_available_at) + ')' : ''}.</Typography>}
        </Card>
        {result.can_review && (result.review || []).map((q, i) => (
          <Card key={q.exam_question_id} sx={cardStyle}>
            <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Question {i + 1} <Chip size="small" label={q.is_correct ? 'Correct' : 'Wrong'} color={q.is_correct ? 'success' : 'error'} /></Typography>
            <Box sx={{ mb: 1.5 }}><MathText>{q.stem}</MathText></Box>
            {q.diagram_url && <img src={q.diagram_url} alt="diagram" style={{ maxWidth: '100%', marginBottom: 12 }} />}
            {optList(q.options).map(([k, t]) => {
              const right = q.correct_option === k;
              const mine = q.chosen_option === k;
              return (
                <Box key={k} sx={{ border: '1px solid ' + (right ? '#2e7d32' : mine ? '#c62828' : '#ccc'), background: right ? '#e8f5e9' : mine ? '#ffebee' : '#fff', borderRadius: '10px', padding: '8px 12px', mb: 1 }}>
                  <b>{k}.</b> <MathText>{optText(t)}</MathText>{mine ? '  (your answer)' : ''}
                </Box>
              );
            })}
            {!q.chosen_option && <Typography variant="body2">You did not answer this question.</Typography>}
            {q.explanation && <Box sx={{ mt: 1 }}><b>Explanation: </b><MathText>{q.explanation}</MathText></Box>}
          </Card>
        ))}
        
      </Box>
    );
  }

  // ---------- LIST ----------
  return (
    <Box sx={wrap}>
      {hero('My exams', 'Find your exams, check when they open and take them here.')}
      {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
      <Card sx={cardStyle}>
        <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Have an exam code?</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <TextField size="small" label="Exam code" value={code} onChange={e => setCode(e.target.value)} />
          <Button sx={primaryBtn} disabled={!code.trim()} onClick={find}>Find exam</Button>
        </Box>
      </Card>
      <Typography variant="h6" sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Available exams ({exams.length})</Typography>
      {exams.length === 0 && <Typography variant="body2">No exams yet. Join a school first, then enter an exam code.</Typography>}
      {exams.map(e => {
        const resumable = !!e.in_progress_attempt_id;
        const noAttemptsLeft = e.attempts_used >= e.max_attempts;
        const canStart = resumable || (e.window_status === 'open' && !noAttemptsLeft);
        return (
          <Card key={e.id} sx={{ ...cardStyle, ...liftStyle }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
              <Typography sx={{ ...fontStyle, fontWeight: 700 }}>{e.title}</Typography>
              <Chip size="small" label={e.window_status} color={e.window_status === 'open' ? 'success' : 'default'} />
            </Box>
            <Typography variant="body2">{e.school_name}</Typography>
            <Typography variant="body2">Opens: {when(e.opens_at)}</Typography>
            <Typography variant="body2">Closes: {when(e.closes_at)}</Typography>
            <Typography variant="body2">{e.duration_minutes} min, {e.question_count} questions, attempts used {e.attempts_used} of {e.max_attempts}</Typography>
            {noAttemptsLeft && !resumable && (<Typography variant="body2" sx={{ mt: 1, color: '#c62828', fontWeight: 600 }}>{e.max_attempts === 1 ? 'You have used your only attempt, so you cannot take this exam again.' : 'You have used all ' + e.max_attempts + ' attempts, so you cannot take this exam again.'}</Typography>)}
            <Button sx={{ ...primaryBtn, mt: 1.5 }} disabled={busy || !canStart} onClick={() => start(e.id)}>{resumable ? 'Resume' : 'Start exam'}</Button>
          </Card>
        );
      })}
    </Box>
  );
}

export default SchoolExamsStudent;
