import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Alert, Box, Button, Card, Chip, Snackbar, TextField, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

const primaryBtn = { backgroundColor: '#1a237e', color: '#fff', textTransform: 'none', fontWeight: 600, '&:hover': { backgroundColor: '#283593' }, '&.Mui-disabled': { backgroundColor: '#c5cae9', color: '#fff' } };
const cardStyle = { borderRadius: '18px', padding: '20px', marginBottom: '16px' };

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
    setShowWarn(false);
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
    axios.post(`${API}/api/school-attempts/${id}/submit`, {}, auth())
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

  const choose = (q, opt) => {
    const previous = answers[q.exam_question_id];
    setAnswers(prev => ({ ...prev, [q.exam_question_id]: opt }));
    axios.put(`${API}/api/school-attempts/${attempt.attempt.id}/answers`, { exam_question_id: q.exam_question_id, chosen_option: opt }, auth())
      .catch(err => {
        if (err.response?.status === 400 && /Time is up/.test(errText(err))) { loadResult(attempt.attempt.id); return; }
        setAnswers(prev => ({ ...prev, [q.exam_question_id]: previous }));
        show('error', 'Answer not saved: ' + errText(err));
      });
  };

  const confirmSubmit = () => {
    const total = attempt.questions.length;
    const done = Object.values(answers).filter(Boolean).length;
    if (window.confirm(`You answered ${done} of ${total}. Submit now?`)) submit(false);
  };

  const wrap = { maxWidth: 900, margin: '0 auto', padding: isMobile ? '16px' : '32px', background: '#fafafa', minHeight: '100vh', ...bodyFont };

  // ---------- ATTEMPT ----------
  if (view === 'attempt' && attempt) {
    const total = attempt.questions.length;
    const done = Object.values(answers).filter(Boolean).length;
    return (
      <Box sx={wrap}>
        <Box sx={{ position: 'sticky', top: 0, zIndex: 5, background: '#1a237e', color: '#fff', borderRadius: '12px', padding: '10px 16px', mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ ...fontStyle, fontWeight: 700 }}>{attempt.exam.title}</Typography>
          <Typography sx={{ ...fontStyle, fontWeight: 700, color: left <= 60 ? '#ffab40' : '#fff' }}>{mmss(left)}</Typography>
        </Box>
        {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
        <Snackbar open={showWarn && left > 0} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
          <Alert severity="warning" variant="filled" onClose={() => setShowWarn(false)}>1 minute left. Your answers save as you click, and the exam submits automatically when the timer reaches 00:00.</Alert>
        </Snackbar>
        <Typography variant="body2" sx={{ mb: 2 }}>Answered {done} of {total}. Your choices save as you click.</Typography>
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
        <Typography variant="h4" sx={{ ...fontStyle, fontWeight: 700, color: '#1a237e', mb: 2 }}>Result</Typography>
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
        <Button sx={primaryBtn} onClick={() => { setView('list'); setResult(null); setMessage(''); }}>Back to my exams</Button>
      </Box>
    );
  }

  // ---------- LIST ----------
  return (
    <Box sx={wrap}>
      <Typography variant="h4" sx={{ ...fontStyle, fontWeight: 700, color: '#1a237e', mb: 2 }}>My exams</Typography>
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
          <Card key={e.id} sx={cardStyle}>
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
