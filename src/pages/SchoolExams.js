import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Checkbox, Chip, FormControlLabel, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';

const EMPTY = { title: '', duration: '60', opens: '', closes: '', shuffle: true, show: 'after_submit', attempts: '1' };
const primaryBtn = { backgroundColor: '#1a237e', color: '#fff', textTransform: 'none', fontWeight: 600, '&:hover': { backgroundColor: '#283593' }, '&.Mui-disabled': { backgroundColor: '#c5cae9', color: '#fff' } };
const cardStyle = { borderRadius: '18px', padding: '20px', marginBottom: '16px' };

function SchoolExams() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [exams, setExams] = useState([]);
  const [avail, setAvail] = useState({ waec_topics: [], school_questions: [] });
  const [form, setForm] = useState(EMPTY);
  const [picks, setPicks] = useState({});
  const [ids, setIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const fontStyle = { fontFamily: "'Space Grotesk', sans-serif" };
  const bodyFont = { fontFamily: "'Inter', sans-serif" };
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const show = (type, text) => { setMessageType(type); setMessage(text); };
  const errText = (err) => err.response?.data?.error || 'Something went wrong.';
  const setField = (name, value) => setForm(prev => ({ ...prev, [name]: value }));
  const when = (v) => new Date(v).toLocaleString();

  const loadExams = () => {
    axios.get(`${API}/api/school-exams/${schoolId}`, auth())
      .then(res => setExams(res.data))
      .catch(err => show('error', errText(err)));
  };
  const loadAvail = () => {
    axios.get(`${API}/api/school-exams/${schoolId}/available-questions`, auth())
      .then(res => setAvail(res.data))
      .catch(err => show('error', errText(err)));
  };

  useEffect(() => {
    loadExams();
    loadAvail();
    // eslint-disable-next-line
  }, [schoolId]);

  const toggleId = (id) => setIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const waecTotal = Object.values(picks).reduce((n, c) => n + (Number(c) || 0), 0);
  const total = waecTotal + ids.length;

  const create = () => {
    setMessage('');
    if (!form.opens || !form.closes) return show('error', 'Pick both an opening and a closing time.');
    const waec_picks = Object.entries(picks)
      .filter(([, c]) => Number(c) > 0)
      .map(([topic, c]) => ({ topic, count: Number(c) }));
    setSaving(true);
    axios.post(`${API}/api/school-exams/${schoolId}`, {
      title: form.title,
      duration_minutes: Number(form.duration),
      opens_at: new Date(form.opens).toISOString(),
      closes_at: new Date(form.closes).toISOString(),
      shuffle: form.shuffle,
      show_answers: form.show,
      max_attempts: Number(form.attempts),
      waec_picks,
      school_question_ids: ids
    }, auth())
      .then(res => {
        show('success', res.data.message + ' It is a draft until you publish it.');
        setForm(EMPTY); setPicks({}); setIds([]);
        loadExams();
      })
      .catch(err => show('error', errText(err)))
      .finally(() => setSaving(false));
  };

  const setPublished = (exam, published) => {
    axios.put(`${API}/api/school-exams/${schoolId}/${exam.id}/publish`, { published }, auth())
      .then(res => { show('success', res.data.message); loadExams(); })
      .catch(err => show('error', errText(err)));
  };

  const remove = (exam) => {
    if (!window.confirm('Delete this exam? This cannot be undone.')) return;
    axios.delete(`${API}/api/school-exams/${schoolId}/${exam.id}`, auth())
      .then(res => { show('success', res.data.message); loadExams(); })
      .catch(err => show('error', errText(err)));
  };

  return (
    <Box sx={{ maxWidth: 900, margin: '0 auto', padding: isMobile ? '16px' : '32px', background: '#fafafa', minHeight: '100vh', ...bodyFont }}>
      <Button size="small" onClick={() => navigate('/schools')} sx={{ textTransform: 'none', color: '#1a237e' }}>Back to schools</Button>
      <Typography variant="h4" sx={{ ...fontStyle, fontWeight: 700, color: '#1a237e', margin: '8px 0 16px' }}>Exams</Typography>

      {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}

      <Card sx={cardStyle}>
        <Typography variant="h6" sx={{ ...fontStyle, fontWeight: 700, mb: 2 }}>New exam</Typography>
        <TextField label="Title" fullWidth size="small" value={form.title} onChange={e => setField('title', e.target.value)} sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <TextField label="Duration (minutes)" type="number" size="small" value={form.duration} onChange={e => setField('duration', e.target.value)} sx={{ width: 170 }} />
          <TextField label="Max attempts" type="number" size="small" value={form.attempts} onChange={e => setField('attempts', e.target.value)} sx={{ width: 130 }} />
          <TextField select label="Show answers" size="small" value={form.show} onChange={e => setField('show', e.target.value)} sx={{ width: 190 }}>
            <MenuItem value="after_submit">After submit</MenuItem>
            <MenuItem value="after_close">After exam closes</MenuItem>
          </TextField>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1 }}>
          <Box><Typography variant="body2" sx={{ mb: 0.5 }}>Opens</Typography><TextField type="datetime-local" size="small" value={form.opens} onChange={e => setField('opens', e.target.value)} /></Box>
          <Box><Typography variant="body2" sx={{ mb: 0.5 }}>Closes</Typography><TextField type="datetime-local" size="small" value={form.closes} onChange={e => setField('closes', e.target.value)} /></Box>
        </Box>
        <FormControlLabel control={<Checkbox checked={form.shuffle} onChange={e => setField('shuffle', e.target.checked)} />} label="Shuffle questions for each student" />

        <Typography sx={{ ...fontStyle, fontWeight: 700, mt: 2, mb: 1 }}>WAEC questions (drawn at random)</Typography>
        {avail.waec_topics.length === 0 && <Typography variant="body2" color="text.secondary">No WAEC topics found.</Typography>}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {avail.waec_topics.map(t => (
            <TextField key={t.topic} label={`${t.topic} (${t.count})`} type="number" size="small" inputProps={{ min: 0, max: t.count }}
              value={picks[t.topic] || ''} onChange={e => setPicks(prev => ({ ...prev, [t.topic]: e.target.value }))} sx={{ width: 260 }} />
          ))}
        </Box>

        <Typography sx={{ ...fontStyle, fontWeight: 700, mt: 2, mb: 1 }}>This school's own questions</Typography>
        {avail.school_questions.length === 0 && <Typography variant="body2" color="text.secondary">No school questions yet.</Typography>}
        <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
          {avail.school_questions.map(q => (
            <FormControlLabel key={q.id} sx={{ display: 'flex' }}
              control={<Checkbox size="small" checked={ids.includes(q.id)} onChange={() => toggleId(q.id)} />}
              label={`#${q.id}  ${q.stem.length > 100 ? q.stem.slice(0, 100) + '...' : q.stem}`} />
          ))}
        </Box>

        <Typography variant="body2" sx={{ mt: 2, mb: 1 }}>Total questions: <b>{total}</b> (1 to 100)</Typography>
        <Button sx={primaryBtn} disabled={saving} onClick={create}>{saving ? 'Creating...' : 'Create exam'}</Button>
      </Card>

      <Typography variant="h6" sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Exams ({exams.length})</Typography>
      {exams.map(e => (
        <Card key={e.id} sx={cardStyle}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1 }}>
            <Typography sx={{ ...fontStyle, fontWeight: 700 }}>{e.title}</Typography>
            <Chip size="small" label={e.published ? 'Published' : 'Draft'} color={e.published ? 'success' : 'default'} />
          </Box>
          <Typography variant="body2">Join code: <b>{e.join_code}</b></Typography>
          <Typography variant="body2">Opens: {when(e.opens_at)}</Typography>
          <Typography variant="body2">Closes: {when(e.closes_at)}</Typography>
          <Typography variant="body2">{e.duration_minutes} min, {e.question_count} questions, {e.attempt_count} attempts</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
            <Button size="small" variant="outlined" onClick={() => navigate(`/schools/${schoolId}/exams/${e.id}/results`)} sx={{ textTransform: 'none' }}>Results</Button>
            <Button size="small" variant="outlined" onClick={() => setPublished(e, !e.published)} sx={{ textTransform: 'none' }}>{e.published ? 'Unpublish' : 'Publish'}</Button>
            <Button size="small" variant="outlined" color="error" disabled={e.attempt_count > 0} onClick={() => remove(e)} sx={{ textTransform: 'none' }}>Delete</Button>
          </Box>
        </Card>
      ))}
    </Box>
  );
}

export default SchoolExams;
