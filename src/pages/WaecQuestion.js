import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import {
  Container, Typography, Box, Paper, Chip, CircularProgress, Alert, Button,
  ToggleButton, ToggleButtonGroup, TextField, Table, TableHead, TableBody,
  TableRow, TableCell, Checkbox, FormControlLabel,
} from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

// Shrinks a phone photo in the browser so it fits the 5 MB upload limit
async function shrinkImage(file, maxSide = 1600, quality = 0.8) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

function methodName(m) {
  return m.is_aliter ? `ALITER ${m.method_group - 1}` : 'Main method';
}

function markedSteps(method) {
  return (method ? method.steps : []).filter((s) => s.mark_type);
}

// The DETAILS / MARKS table. When marking is on, the chosen method gets tick boxes.
function SchemeTable({ methods, marking, locked, chosen, ticked, onToggle }) {
  return (
    <>
      {methods.map((m) => {
        const enabled = marking && m.method_group === chosen;
        return (
          <Box key={m.method_group} sx={{ mb: 2 }}>
            {methods.length > 1 && (
              <Typography
                sx={{ fontWeight: 600, mb: 1, color: m.is_aliter ? '#B45309' : '#202973' }}
              >
                {methodName(m)}
                {enabled ? ' (tick the marks you earned here)' : ''}
              </Typography>
            )}
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>DETAILS</TableCell>
                    <TableCell sx={{ fontWeight: 700, width: '40%' }}>MARKS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {m.steps.map((s) => (
                    <TableRow key={s.step_order}>
                      <TableCell>
                        <MathText>{s.details}</MathText>
                        {s.diagram_url && (
                          <Box sx={{ mt: 1 }}>
                            <img
                              src={s.diagram_url}
                              alt="Diagram"
                              style={{ maxWidth: '100%', height: 'auto' }}
                            />
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        {s.mark_type && enabled && (
                          <FormControlLabel
                            sx={{ mr: 1 }}
                            control={
                              <Checkbox
                                size="small"
                                checked={ticked.includes(s.step_order)}
                                disabled={locked}
                                onChange={() => onToggle(s.step_order)}
                              />
                            }
                            label={<strong>{s.mark_type}{s.mark_value}</strong>}
                          />
                        )}
                        {s.mark_type && !enabled && (
                          <strong>{s.mark_type}{s.mark_value} </strong>
                        )}
                        {s.notes && <MathText>{s.notes}</MathText>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Box>
        );
      })}
    </>
  );
}

export default function WaecQuestion() {
  const { id } = useParams();
  const [q, setQ] = useState(null);
  const [mode, setMode] = useState('attempt'); // 'attempt' or 'solution'
  const [answers, setAnswers] = useState({});
  const [photos, setPhotos] = useState({});
  const [revealed, setRevealed] = useState({});
  const [ticks, setTicks] = useState({});
  const [saved, setSaved] = useState({});
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setMode('attempt');
    setAnswers({});
    setPhotos({});
    setRevealed({});
    setTicks({});
    setSaved({});
    setHistory([]);
    axios
      .get(`${API}/api/waec/questions/${id}`, { headers: authHeader() })
      .then((res) => {
        setQ(res.data);
        setError('');
        return axios
          .get(`${API}/api/waec/attempts`, {
            headers: authHeader(),
            params: { exam_id: res.data.exam_id, question_number: res.data.number },
          })
          .then((h) => setHistory(h.data))
          .catch(() => {});
      })
      .catch((err) => setError(err.response?.data?.error || 'Could not load this question.'))
      .finally(() => setLoading(false));
  }, [id]);

  const loadHistory = (examId, number) =>
    axios
      .get(`${API}/api/waec/attempts`, {
        headers: authHeader(),
        params: { exam_id: examId, question_number: number },
      })
      .then((h) => setHistory(h.data))
      .catch(() => {});

  const handlePhoto = async (partId, file) => {
    if (!file) return;
    setPhotos((prev) => ({ ...prev, [partId]: { uploading: true } }));
    try {
      const blob = await shrinkImage(file);
      if (!blob) throw new Error('Could not shrink the photo');
      const form = new FormData();
      form.append('image', blob, 'working.jpg');
      const res = await axios.post(`${API}/api/upload/image`, form, { headers: authHeader() });
      setPhotos((prev) => ({ ...prev, [partId]: { url: res.data.url } }));
    } catch (err) {
      setPhotos((prev) => ({
        ...prev,
        [partId]: { error: 'Could not upload that photo. You can still type your working.' },
      }));
    }
  };

  const submitPart = (p) => {
    setRevealed((prev) => ({ ...prev, [p.id]: true }));
    setTicks((prev) => ({
      ...prev,
      [p.id]: { method: p.methods[0] ? p.methods[0].method_group : 1, steps: [] },
    }));
  };

  const tryAgain = (p) => {
    setRevealed((prev) => ({ ...prev, [p.id]: false }));
    setTicks((prev) => {
      const next = { ...prev };
      delete next[p.id];
      return next;
    });
    setSaved((prev) => {
      const next = { ...prev };
      delete next[p.id];
      return next;
    });
  };

  const chooseMethod = (partId, group) => {
    setTicks((prev) => ({ ...prev, [partId]: { method: group, steps: [] } }));
  };

  const toggleTick = (partId, stepOrder) => {
    setTicks((prev) => {
      const cur = prev[partId] || { method: 1, steps: [] };
      const steps = cur.steps.includes(stepOrder)
        ? cur.steps.filter((n) => n !== stepOrder)
        : [...cur.steps, stepOrder];
      return { ...prev, [partId]: { ...cur, steps } };
    });
  };

  const saveAttempt = async (p) => {
    const t = ticks[p.id] || { method: 1, steps: [] };
    const photo = photos[p.id] || {};
    try {
      const res = await axios.post(
        `${API}/api/waec/attempts`,
        {
          exam_id: q.exam_id,
          question_number: q.number,
          part_label: p.label || '',
          typed_answer: answers[p.id] || '',
          image_url: photo.url || null,
          method_group: t.method,
          ticked_steps: t.steps,
        },
        { headers: authHeader() }
      );
      setSaved((prev) => ({ ...prev, [p.id]: res.data }));
      loadHistory(q.exam_id, q.number);
    } catch (err) {
      setSaved((prev) => ({
        ...prev,
        [p.id]: { error: err.response?.data?.error || 'Could not save your score.' },
      }));
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !q) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error || 'Question not found.'}</Alert>
        <Button component={Link} to="/waec/theory">Back to questions</Button>
      </Container>
    );
  }

  const allRevealed = q.parts.every((p) => mode === 'solution' || revealed[p.id]);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button component={Link} to={`/waec/theory?exam=${q.exam_id}`} sx={{ mb: 2 }}>
        ← Back to questions
      </Button>

      <Typography variant="h5" sx={{ color: '#202973', fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700, mb: 1 }}>
        {q.year} {q.subject} ({q.paper}) — Question {q.number}
      </Typography>

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        {q.total_marks != null && <Chip label={`${q.total_marks} marks`} />}
        {q.topics.map((t) => (
          <Chip key={t.id} label={t.name} variant="outlined" />
        ))}
      </Box>

      <ToggleButtonGroup
        exclusive
        value={mode}
        onChange={(e, value) => value && setMode(value)}
        sx={{ mb: 3 }}
      >
        <ToggleButton value="attempt">Attempt first</ToggleButton>
        <ToggleButton value="solution">View solution</ToggleButton>
      </ToggleButtonGroup>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Typography component="div">
          <MathText>{q.stem}</MathText>
        </Typography>
        {q.diagram_url && (
          <Box sx={{ mt: 2 }}>
            <img src={q.diagram_url} alt="Question diagram" style={{ maxWidth: '100%' }} />
          </Box>
        )}
      </Paper>

      {q.parts.map((p) => {
        const show = mode === 'solution' || revealed[p.id];
        const marking = mode === 'attempt' && !!revealed[p.id];
        const t = ticks[p.id] || { method: p.methods[0] ? p.methods[0].method_group : 1, steps: [] };
        const chosenMethod = p.methods.find((m) => m.method_group === t.method) || p.methods[0];
        const steps = markedSteps(chosenMethod);
        const available = steps.reduce((sum, s) => sum + (s.mark_value || 0), 0);
        const tickedMarks = steps
          .filter((s) => t.steps.includes(s.step_order))
          .reduce((sum, s) => sum + (s.mark_value || 0), 0);
        const photo = photos[p.id] || {};
        const done = saved[p.id];
        const isSaved = !!done && !done.error;
        const past = history.filter((a) => a.part_label === (p.label || ''));

        return (
          <Paper key={p.id} variant="outlined" sx={{ p: 2, mb: 2 }}>
            <Typography component="div" sx={{ fontWeight: 600, mb: 1 }}>
              {p.label ? `(${p.label}) ` : ''}
              <MathText>{p.prompt}</MathText>
              {p.marks != null && (
                <span style={{ color: '#6b7280', fontWeight: 400 }}> [{p.marks} marks]</span>
              )}
            </Typography>

            {!show && (
              <>
                <TextField
                  multiline
                  minRows={4}
                  fullWidth
                  placeholder="Write your working here..."
                  value={answers[p.id] || ''}
                  onChange={(e) => setAnswers({ ...answers, [p.id]: e.target.value })}
                  sx={{ mb: 1 }}
                />
                <Box sx={{ mb: 1 }}>
                  <Button component="label" variant="outlined" size="small" disabled={!!photo.uploading}>
                    {photo.url ? 'Change photo' : 'Upload photo of your working'}
                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handlePhoto(p.id, e.target.files[0]);
                        e.target.value = '';
                      }}
                    />
                  </Button>
                  {photo.uploading && <CircularProgress size={18} sx={{ ml: 1 }} />}
                  {photo.error && <Alert severity="warning" sx={{ mt: 1 }}>{photo.error}</Alert>}
                  {photo.url && (
                    <Box sx={{ mt: 1 }}>
                      <img
                        src={photo.url}
                        alt="Your working"
                        style={{ maxWidth: '100%', maxHeight: 240 }}
                      />
                      <div>
                        <Button size="small" onClick={() => setPhotos({ ...photos, [p.id]: {} })}>
                          Remove photo
                        </Button>
                      </div>
                    </Box>
                  )}
                </Box>
                <Button
                  variant="contained" sx={{ bgcolor: '#ED772F', '&:hover': { bgcolor: '#D96620' }, textTransform: 'none', fontWeight: 600 }}
                  disabled={!!photo.uploading}
                  onClick={() => submitPart(p)}
                >
                  Submit and see marking scheme
                </Button>
              </>
            )}

            {show && (
              <>
                {mode === 'attempt' && (answers[p.id] || photo.url) && (
                  <Box sx={{ bgcolor: '#F3F4F6', p: 1.5, borderRadius: 1, mb: 2 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 0.5 }}>
                      Your working
                    </Typography>
                    {answers[p.id] && (
                      <Typography sx={{ whiteSpace: 'pre-wrap' }}>{answers[p.id]}</Typography>
                    )}
                    {photo.url && (
                      <img
                        src={photo.url}
                        alt="Your working"
                        style={{ maxWidth: '100%', maxHeight: 300, marginTop: 8 }}
                      />
                    )}
                  </Box>
                )}

                {marking && available > 0 && (
                  <Typography sx={{ mb: 1, color: 'text.secondary' }}>
                    Compare your working with the scheme and tick each mark you earned. Be honest,
                    this is for your own practice.
                  </Typography>
                )}

                {marking && p.methods.length > 1 && (
                  <Box sx={{ mb: 1 }}>
                    <Typography sx={{ fontSize: 13, mb: 0.5 }}>Which method did you use?</Typography>
                    <ToggleButtonGroup
                      exclusive
                      size="small"
                      value={t.method}
                      disabled={isSaved}
                      onChange={(e, v) => v && chooseMethod(p.id, v)}
                    >
                      {p.methods.map((m) => (
                        <ToggleButton key={m.method_group} value={m.method_group}>
                          {methodName(m)}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                  </Box>
                )}

                <SchemeTable
                  methods={p.methods}
                  marking={marking}
                  locked={isSaved}
                  chosen={t.method}
                  ticked={t.steps}
                  onToggle={(n) => toggleTick(p.id, n)}
                />

                {marking && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mt: 1 }}>
                    {available > 0 && (<Typography sx={{ fontWeight: 600 }}>
                      Score: {tickedMarks} / {available}
                    </Typography>)}
                    {!isSaved && available > 0 && (
                      <Button variant="contained" sx={{ bgcolor: '#ED772F', '&:hover': { bgcolor: '#D96620' }, textTransform: 'none', fontWeight: 600 }} onClick={() => saveAttempt(p)}>
                        Save my score
                      </Button>
                    )}
                    <Button onClick={() => tryAgain(p)}>Try again</Button>
                  </Box>
                )}

                {isSaved && (
                  <Alert severity="success" sx={{ mt: 1 }}>
                    Saved: {done.marks_awarded} / {done.marks_available} marks.
                  </Alert>
                )}
                {done && done.error && (
                  <Alert severity="error" sx={{ mt: 1 }}>{done.error}</Alert>
                )}
              </>
            )}

            {past.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Your previous attempts</Typography>
                {past.slice(0, 5).map((a) => (
                  <Typography key={a.id} sx={{ fontSize: 13, color: 'text.secondary' }}>
                    {a.marks_awarded} / {a.marks_available} marks ·{' '}
                    {new Date(a.created_at).toLocaleDateString()}
                    {a.image_url && (
                      <>
                        {' · '}
                        <a href={a.image_url} target="_blank" rel="noreferrer">photo</a>
                      </>
                    )}
                  </Typography>
                ))}
              </Box>
            )}
          </Paper>
        );
      })}

      {allRevealed && q.pitfalls.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography sx={{ fontWeight: 600, mb: 1 }}>Common mistakes</Typography>
          {q.pitfalls.map((pf) => (
            <Typography key={pf.id} component="div" sx={{ mb: 0.5 }}>
              • <MathText>{pf.text}</MathText>
            </Typography>
          ))}
        </Paper>
      )}
    </Container>
  );
}
