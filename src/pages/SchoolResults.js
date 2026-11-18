import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

const primaryBtn = { backgroundColor: '#1a237e', color: '#fff', textTransform: 'none', fontWeight: 600, '&:hover': { backgroundColor: '#283593' } };
const cardStyle = { borderRadius: '18px', padding: '20px', marginBottom: '16px' };
const cell = { padding: '8px 10px', borderBottom: '1px solid #eee', textAlign: 'left', fontSize: 14, whiteSpace: 'nowrap' };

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

  // ---------- ONE STUDENT ----------
  if (detail) {
    const attempt = detail.attempts[attemptIdx];
    const chosen = {};
    const correct = {};
    if (attempt) attempt.answers.forEach(a => { chosen[a.exam_question_id] = a.chosen_option; correct[a.exam_question_id] = a.is_correct; });
    return (
      <Box sx={wrap}>
        <Button size="small" onClick={() => setDetail(null)} sx={{ textTransform: 'none', color: '#1a237e' }}>Back to results</Button>
        <Typography variant="h4" sx={{ ...fontStyle, fontWeight: 700, color: '#1a237e', margin: '8px 0 4px' }}>{detail.student.name}</Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>{detail.student.email} | {detail.exam.title}</Typography>
        {message && <Alert severity="error" onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}
        {detail.attempts.length === 0 && <Typography variant="body2">This student has not started this exam.</Typography>}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {detail.attempts.map((a, i) => (
            <Chip key={a.id} clickable label={`Attempt ${a.attempt_no}: ${a.status}${a.status !== 'in_progress' ? ' ' + a.score + '/' + a.total : ''}`}
              color={i === attemptIdx ? 'primary' : 'default'} onClick={() => setAttemptIdx(i)} />
          ))}
        </Box>
        {attempt && (
          <Card sx={cardStyle}>
            <Typography variant="body2">Started: {when(attempt.started_at)}</Typography>
            <Typography variant="body2">Submitted: {when(attempt.submitted_at)}</Typography>
            {attempt.status !== 'in_progress' && <Typography variant="h5" sx={{ ...fontStyle, fontWeight: 700, mt: 1 }}>{attempt.score} / {attempt.total}{attempt.percentage !== null ? ` (${attempt.percentage}%)` : ''}</Typography>}
          </Card>
        )}
        {attempt && (attempt.speed || (attempt.events && attempt.events.length > 0)) && (
          <Card sx={cardStyle}>
            <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Exam lock log</Typography>
            <Typography variant="caption" sx={{ display: 'block', mb: 1, color: '#666' }}>This log is a hint for the teacher, not proof.</Typography>
            {attempt.speed && attempt.speed.answered > 0 && (
              <Typography variant="body2" sx={{ mb: 1 }}>
                Answer speed: {attempt.speed.answered} answered, about {attempt.speed.avg_seconds ?? '-'} seconds each.{' '}
                {attempt.speed.flag && <Chip size="small" color="warning" label="Very fast answers" />}
              </Typography>
            )}
            {(!attempt.events || attempt.events.length === 0) ? (
              <Typography variant="body2">No lock events were recorded for this attempt.</Typography>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <thead>
                    <tr><th style={cell}>Time</th><th style={cell}>Event</th><th style={cell}>Seconds</th><th style={cell}>Counted</th><th style={cell}>Note</th></tr>
                  </thead>
                  <tbody>
                    {attempt.events.map((e, i) => (
                      <tr key={i}>
                        <td style={cell}>{when(e.client_at || e.received_at)}</td>
                        <td style={cell}>{({ tab_hidden: 'Left the tab', window_blur: 'Left the window', fullscreen_exit: 'Left fullscreen', copy: 'Copy blocked', paste: 'Paste blocked', cut: 'Cut blocked', right_click: 'Right-click blocked', inactive: 'Away 30 s', network_lost: 'Network lost', network_back: 'Network back', auto_submit: 'Auto-submitted' })[e.event_type] || e.event_type}</td>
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
      <Button size="small" onClick={() => navigate(`/schools/${schoolId}/exams`)} sx={{ textTransform: 'none', color: '#1a237e' }}>Back to exams</Button>
      <Typography variant="h4" sx={{ ...fontStyle, fontWeight: 700, color: '#1a237e', margin: '8px 0 16px' }}>Results</Typography>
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
                    <th style={cell}>Name</th><th style={cell}>Email</th><th style={cell}>Attempts</th>
                    <th style={cell}>Latest</th><th style={cell}>Best score</th><th style={cell}>Submitted</th><th style={cell}>Leaves</th><th style={cell}>Blocked actions</th><th style={cell}>Auto-submitted</th><th style={cell}></th>
                  </tr>
                </thead>
                <tbody>
                  {data.students.map(s => (
                    <tr key={s.student_id}>
                      <td style={cell}>{s.name}</td>
                      <td style={cell}>{s.email}</td>
                      <td style={cell}>{s.attempts_used} / {data.exam.max_attempts}</td>
                      <td style={cell}>{s.latest_status ? <Chip size="small" label={s.latest_status} color={statusColor(s.latest_status)} /> : 'Not started'}</td>
                      <td style={cell}>{s.best_score !== null && s.best_score !== undefined ? `${s.best_score} / ${s.best_total} (${s.best_percentage}%)` : '-'}</td>
                      <td style={cell}>{when(s.latest_submitted_at)}</td><td style={cell}>{s.leaves_counted ?? '-'}</td><td style={cell}>{s.other_violations ?? '-'}</td><td style={cell}>{s.auto_submitted ? <Chip size="small" label="Yes" color="error" /> : 'No'}</td>
                      <td style={cell}>{s.attempts_used > 0 && <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => openStudent(s.student_id)}>View</Button>}</td>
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
