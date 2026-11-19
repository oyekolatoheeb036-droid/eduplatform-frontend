import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

const primaryBtn = { backgroundColor: '#ff6f00', color: '#fff', borderRadius: '12px', px: 3, textTransform: 'none', fontWeight: 700, boxShadow: '0 4px 0 #B45309, 0 8px 16px rgba(255,111,0,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease', '&:hover': { backgroundColor: '#F59E0B', transform: 'translateY(-2px)' }, '&:active': { transform: 'translateY(3px)', boxShadow: '0 1px 0 #B45309' }, '&.Mui-disabled': { backgroundColor: '#E4E7F2', color: '#9aa0b8', boxShadow: 'none' } };
const cardStyle = { borderRadius: '20px', padding: '24px', marginBottom: '22px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', background: '#fff', boxShadow: '0 1px 2px rgba(26,35,126,0.06), 0 6px 16px rgba(26,35,126,0.08), 0 16px 32px rgba(26,35,126,0.06)' };
const cell = { padding: '8px 10px', borderBottom: '1px solid #eee', textAlign: 'left', fontSize: 14, whiteSpace: 'nowrap' };
const cellTight = { padding: '8px 6px', borderBottom: '1px solid #eee', textAlign: 'left', fontSize: 13, whiteSpace: 'normal', wordBreak: 'normal', overflowWrap: 'normal', verticalAlign: 'middle' };
const cellKeep = { ...cellTight, whiteSpace: 'nowrap' };
const cellEmail = { ...cellTight, overflowWrap: 'normal' };
const cellMid = { ...cellTight, whiteSpace: 'nowrap', textAlign: 'center' };

const thLog = { ...cell, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#5c6bc0', background: '#f5f6fc', borderBottom: '2px solid #e4e7f2' };
const optList = (o) => {
  if (Array.isArray(o)) return o.map((t, i) => [String.fromCharCode(65 + i), t]);
  return Object.entries(o || {}).sort(([a], [b]) => a.localeCompare(b));
};
const optText = (t) => (typeof t === 'string' ? t : JSON.stringify(t));
const when = (v) => (v ? new Date(v).toLocaleString() : '-');
const statusColor = (s) => (s === 'submitted' ? 'success' : s === 'timed_out' ? 'warning' : 'default');

function SchoolResults() {
  const { schoolId, examId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const fontStyle = { fontFamily: "'Space Grotesk', sans-serif" };
  const bodyFont = { fontFamily: "'Inter', sans-serif" };
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const errText = (err) => err.response?.data?.error || 'Something went wrong.';

  const [data, setData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [attemptIdx, setAttemptIdx] = useState(0);
  const [message, setMessage] = useState('');
  const [confirmExtra, setConfirmExtra] = useState(null);
  const [info, setInfo] = useState(null);
  const grantExtra = () => {
    setMessage(''); setInfo(null); setConfirmExtra(null);
    const sid = detail.student.id;
    const sname = detail.student.name;
    const base = `${API}/api/school-results/${schoolId}/exams/${examId}`;
    axios.post(`${base}/students/${sid}/extra-attempt`, {}, auth())
      .then(res => {
        setInfo({ id: sid, text: `Done. ${sname} now has ${res.data.max_attempts} attempts in total and can start the next one.` });
        return Promise.all([axios.get(base, auth()), axios.get(`${base}/students/${sid}`, auth())]);
      })
      .then(r => { if (r) { setData(r[0].data); setDetail(r[1].data); } })
      .catch(err => setMessage(errText(err)));
  };

  useEffect(() => {
    axios.get(`${API}/api/school-results/${schoolId}/exams/${examId}`, auth())
      .then(res => setData(res.data))
      .catch(err => setMessage(errText(err)));
    // eslint-disable-next-line
  }, [schoolId, examId]);

  const openStudent = (studentId) => {
    setMessage('');
    axios.get(`${API}/api/school-results/${schoolId}/exams/${examId}/students/${studentId}`, auth())
      .then(res => { setDetail(res.data); setAttemptIdx(Math.max(0, res.data.attempts.length - 1)); window.scrollTo(0, 0); })
      .catch(err => setMessage(errText(err)));
  };

  const wrap = { maxWidth: 1000, margin: '0 auto', padding: isMobile ? '16px' : '32px', background: '#fafafa', minHeight: '100vh', ...bodyFont };
  const hero = (title, sub, backPill) => (<Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '24px', mb: 3.5, p: isMobile ? '24px 20px' : '36px 44px', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a237e 55%, #1E2A78 100%)', boxShadow: '0 4px 8px rgba(10,10,10,0.15), 0 16px 32px rgba(26,35,126,0.25), 0 32px 64px rgba(26,35,126,0.18)' }}><Box sx={{ position: 'absolute', right: '-30px', top: '-40px', width: '200px', height: '230px', background: '#ff6f00', opacity: 0.92, clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} /><Box sx={{ position: 'absolute', right: '130px', bottom: '-50px', width: '110px', height: '126px', background: 'rgba(255,255,255,0.10)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />{backPill}<Typography sx={{ position: 'relative', color: '#fff', fontWeight: 800, fontSize: isMobile ? '32px' : '42px', lineHeight: 1.1, ...fontStyle }}>{title}</Typography><Typography sx={{ position: 'relative', color: '#E4E7F2', fontSize: isMobile ? '14px' : '16px', mt: 1.25, ...bodyFont }}>{sub}</Typography></Box>);

  // ---------- ONE STUDENT ----------
  if (detail) {
    const attempt = detail.attempts[attemptIdx];
    const chosen = {};
    const correct = {};
    if (attempt) attempt.answers.forEach(a => { chosen[a.exam_question_id] = a.chosen_option; correct[a.exam_question_id] = a.is_correct; });
    return (
      <Box sx={wrap}>
        
        {hero(detail.student.name, 'Answers and exam lock log for this student.', <Button size="small" onClick={() => setDetail(null)} sx={{ position: 'relative', textTransform: 'none', color: '#E4E7F2', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '10px', px: 1.75, mb: 1.5, ...bodyFont, '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.12)' } }}>&larr; Back to results</Button>)}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mb: 2 }}><Chip label={detail.exam.title} sx={{ fontWeight: 700, borderRadius: '10px', background: '#e8eaf6', color: '#1a237e' }} /><Typography variant="body2" sx={{ color: '#5f6368', wordBreak: 'break-all' }}>{detail.student.email}</Typography></Box>
        {message && <Alert severity="error" onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
        <Box sx={{ mb: 2 }}>
          {confirmExtra !== detail.student.id && <Button size="small" sx={primaryBtn} onClick={() => setConfirmExtra(detail.student.id)}>+ Allow another attempt</Button>}
          {confirmExtra === detail.student.id && (<Alert severity="warning" action={<><Button color="inherit" size="small" onClick={grantExtra}>Yes</Button><Button color="inherit" size="small" onClick={() => setConfirmExtra(null)}>Cancel</Button></>}>Give {detail.student.name} one more attempt on {detail.exam.title}?</Alert>)}
          {info && info.id === detail.student.id && <Alert severity="success" onClose={() => setInfo(null)} sx={{ mt: 1 }}>{info.text}</Alert>}
        </Box>
        {detail.attempts.length === 0 && <Typography variant="body2">This student has not started this exam.</Typography>}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {detail.attempts.map((a, i) => (
            <Chip key={a.id} clickable label={`Attempt ${a.attempt_no} · ${a.status === 'in_progress' ? 'in progress' : a.score + '/' + a.total + (a.status === 'submitted' ? '' : ', ' + String(a.status).replace(/_/g, ' '))}`}
              onClick={() => setAttemptIdx(i)} sx={{ fontWeight: 700, borderRadius: '10px', height: 34, ...(i === attemptIdx ? { background: '#1a237e', color: '#fff', '&:hover': { background: '#1a237e' } } : { background: '#fff', color: '#1a237e', border: '1px solid', borderColor: '#c5cae9', '&:hover': { background: '#eef0fb' } }) }} />
          ))}
        </Box>
        {attempt && (
          <Card sx={cardStyle}>
            <Typography variant="body2" sx={{ color: '#5f6368' }}>Started: {when(attempt.started_at)}</Typography>
            <Typography variant="body2" sx={{ color: '#5f6368' }}>Submitted: {when(attempt.submitted_at)}</Typography>
            {attempt.status !== 'in_progress' && <Typography variant="h5" sx={{ ...fontStyle, fontWeight: 700, mt: 1 }}>{attempt.score} / {attempt.total}{attempt.percentage !== null ? ` (${attempt.percentage}%)` : ''}</Typography>}
          </Card>
        )}
        {attempt && (attempt.speed || (attempt.events && attempt.events.length > 0)) && (
          <Card sx={cardStyle}>
            <Typography sx={{ ...fontStyle, fontWeight: 700, fontSize: 18, color: '#1a237e', mb: 1 }}>Exam lock log</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, px: 1.5, py: 1, borderRadius: '10px', background: '#f5f6fc', borderLeft: '4px solid #5c6bc0' }}><Typography sx={{ fontSize: 13, color: '#3c4043' }}><b>Note:</b> This log shows what happened during the exam. Use it as a guide.</Typography></Box>
            {attempt.speed && attempt.speed.answered > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
  <Typography sx={{ ...fontStyle, fontWeight: 700, fontSize: 13, color: '#1a237e' }}>Answer speed</Typography>
  <Chip size="small" label={`${attempt.speed.answered} answered`} sx={{ fontWeight: 600, background: '#e8eaf6', color: '#1a237e' }} />
  <Chip size="small" label={`about ${attempt.speed.avg_seconds ?? '-'} s each`} sx={{ fontWeight: 600, background: '#e8eaf6', color: '#1a237e' }} />
  {attempt.speed.flag && <Chip size="small" color="warning" label="Very fast answers" sx={{ fontWeight: 700 }} />}
</Box>
            )}
            {(!attempt.events || attempt.events.length === 0) ? (
              <Typography variant="body2">No lock events were recorded for this attempt.</Typography>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <thead>
                    <tr><th style={thLog}>Time</th><th style={thLog}>Event</th><th style={thLog}>Seconds</th><th style={thLog}>Counted</th><th style={thLog}>Note</th></tr>
                  </thead>
                  <tbody>
                    {(() => { const n = attempt.events.filter(e => (e.event_type === 'tab_hidden' || e.event_type === 'window_blur' || e.event_type === 'fullscreen_exit') && !e.counted && !(e.duration_seconds > 0)).length; return n > 0 ? (<tr><td style={cell} colSpan={5}><i>{n} very short leave{n === 1 ? '' : 's'} (under 1 second, not counted) hidden</i></td></tr>) : null; })()}
                    {attempt.events.filter(e => !((e.event_type === 'tab_hidden' || e.event_type === 'window_blur' || e.event_type === 'fullscreen_exit') && !e.counted && !(e.duration_seconds > 0))).map((e, i) => (
                      <tr key={i}>
                        <td style={{ ...cell, fontVariantNumeric: 'tabular-nums', color: '#3c4043' }}>{when(e.client_at || e.received_at)}</td>
                        <td style={{ ...cell, ...fontStyle, fontWeight: 600 }}>{({ tab_hidden: 'Left the tab', window_blur: 'Left the window', fullscreen_exit: 'Left fullscreen', copy: 'Copy blocked', paste: 'Paste blocked', cut: 'Cut blocked', right_click: 'Right-click blocked', inactive: (e.note && e.note.indexOf('no activity') === 0) ? 'No activity 3 min' : 'Away 30 s', network_lost: 'Network lost', network_back: 'Network back', auto_submit: 'Auto-submitted' })[e.event_type] || e.event_type}</td>
                        <td style={cell}>{e.duration_seconds ?? '-'}</td>
                        <td style={cell}>{e.counted ? <Chip size="small" label="Counted" color="error" /> : 'No'}</td>
                        <td style={cell}>{e.note || (e.offline ? 'while offline' : '')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            )}
          </Card>
        )}
        {attempt && detail.questions.map((q, i) => {
          const mine = chosen[q.exam_question_id];
          return (
            <Card key={q.exam_question_id} sx={cardStyle}>
              <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>
                Question {i + 1}{' '}
                {mine ? <Chip size="small" label={correct[q.exam_question_id] ? 'Correct' : 'Wrong'} color={correct[q.exam_question_id] ? 'success' : 'error'} /> : <Chip size="small" label="Not answered" />}
              </Typography>
              <Box sx={{ mb: 1.5 }}><MathText>{q.stem}</MathText></Box>
              {optList(q.options).map(([k, t]) => {
                const right = q.correct_option === k;
                const picked = mine === k;
                return (
                  <Box key={k} sx={{ border: '1px solid ' + (right ? '#2e7d32' : picked ? '#c62828' : '#ccc'), background: right ? '#e8f5e9' : picked ? '#ffebee' : '#fff', borderRadius: '10px', padding: '8px 12px', mb: 1 }}>
                    <b>{k}.</b> <MathText>{optText(t)}</MathText>{picked ? '  (student answer)' : ''}
                  </Box>
                );
              })}
              {q.explanation && <Box sx={{ mt: 1 }}><b>Explanation: </b><MathText>{q.explanation}</MathText></Box>}
            </Card>
          );
        })}
      </Box>
    );
  }

  // ---------- ALL STUDENTS ----------
  return (
    <Box sx={wrap}>
      
      {hero('Results', 'See how each student did and review the exam lock log.', <Button size="small" onClick={() => navigate(`/schools/${schoolId}/exams`)} sx={{ position: 'relative', textTransform: 'none', color: '#E4E7F2', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '10px', px: 1.75, mb: 1.5, ...bodyFont, '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.12)' } }}>&larr; Back to exams</Button>)}
      {message && <Alert severity="error" onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
      {data && (
        <>
          <Card sx={cardStyle}>
            <Typography sx={{ ...fontStyle, fontWeight: 700 }}>{data.exam.title} <Chip size="small" label={data.exam.published ? 'Published' : 'Draft'} color={data.exam.published ? 'success' : 'default'} /></Typography>
            <Typography variant="body2">Opens: {when(data.exam.opens_at)}</Typography>
            <Typography variant="body2">Closes: {when(data.exam.closes_at)}</Typography>
            <Typography variant="body2">{data.exam.duration_minutes} min, {data.exam.question_count} questions, max attempts {data.exam.max_attempts}</Typography>
          </Card>
          <Typography variant="h6" sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Students ({data.students.length})</Typography>
          {data.students.length === 0 && <Typography variant="body2">This school has no student members yet.</Typography>}
          {data.students.length > 0 && (
            <Card sx={{ ...cardStyle, overflowX: 'auto' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={cellTight}>Name</th><th style={cellTight}>Email</th><th style={cellMid}>Attempts</th>
                    <th style={cellMid}>Latest</th><th style={cellMid}>Best score</th><th style={cellKeep}>Submitted</th><th style={cellMid}>Leaves</th><th style={cellMid}>Blocked actions</th><th style={cellMid}>Auto-submitted</th><th style={cellTight}></th>
                  </tr>
                </thead>
                <tbody>
                  {data.students.map(s => (
                    <tr key={s.student_id}>
                      <td style={cellTight}>{s.name}</td>
                      <td style={cellEmail}>{String(s.email || '').split('@').map((p, i) => (i === 0 ? p : <React.Fragment key={i}><wbr />@{p}</React.Fragment>))}</td>
                      <td style={cellMid}>{s.attempts_used} / {data.exam.max_attempts + (s.extra_attempts || 0)}</td>
                      <td style={cellMid}>{s.latest_status ? <Chip size="small" label={s.latest_status} color={statusColor(s.latest_status)} /> : 'Not started'}</td>
                      <td style={cellMid}>{s.best_score !== null && s.best_score !== undefined ? `${s.best_score} / ${s.best_total} (${s.best_percentage}%)` : '-'}</td>
                      <td style={cellKeep}>{when(s.latest_submitted_at)}</td><td style={cellMid}>{s.leaves_counted ?? '-'}</td><td style={cellMid}>{s.other_violations ?? '-'}</td><td style={cellMid}>{s.auto_submitted ? <Chip size="small" label="Yes" color="error" /> : 'No'}</td>
                      <td style={cellMid}>{s.attempts_used > 0 && <Button size="small" sx={primaryBtn} onClick={() => openStudent(s.student_id)}>View</Button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </Box>
  );
}

export default SchoolResults;
