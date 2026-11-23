import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Checkbox, Chip, FormControlLabel, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';

const EMPTY = { title: '', duration: '60', opens: '', closes: '', shuffle: true, show: 'after_submit', attempts: '1', lockOn: false, leaves: '3', grace: '10' };
const CLASS_LEVELS = ['JSS1', 'JSS2', 'JSS3', 'SS1', 'SS2', 'SS3'];
const DIFF = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const NO_QF = { subject: '', class_level: '', topic: '', difficulty: '' };
const primaryBtn = { backgroundColor: '#ff6f00', color: '#fff', borderRadius: '12px', px: 3, textTransform: 'none', fontWeight: 700, boxShadow: '0 4px 0 #B45309, 0 8px 16px rgba(255,111,0,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease', '&:hover': { backgroundColor: '#F59E0B', transform: 'translateY(-2px)' }, '&:active': { transform: 'translateY(3px)', boxShadow: '0 1px 0 #B45309' }, '&.Mui-disabled': { backgroundColor: '#E4E7F2', color: '#9aa0b8', boxShadow: 'none' } };
const cardStyle = { borderRadius: '20px', padding: '24px', marginBottom: '22px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', background: '#fff', boxShadow: '0 1px 2px rgba(26,35,126,0.06), 0 6px 16px rgba(26,35,126,0.08), 0 16px 32px rgba(26,35,126,0.06)', transition: 'transform 0.25s ease, box-shadow 0.25s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 2px 4px rgba(26,35,126,0.08), 0 12px 24px rgba(26,35,126,0.12), 0 24px 48px rgba(26,35,126,0.10)' } };
const outlineBtn = { textTransform: 'none', fontWeight: 600, borderRadius: '10px', color: '#1a237e', borderColor: '#1a237e', '&:hover': { backgroundColor: '#1a237e', color: '#fff', borderColor: '#1a237e' } };

function SchoolExams() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [exams, setExams] = useState([]);
  const [avail, setAvail] = useState({ waec_topics: [], school_questions: [] });
  const [form, setForm] = useState(EMPTY);
  const [picks, setPicks] = useState({});
  const [ids, setIds] = useState([]);
  const [qf, setQf] = useState(NO_QF);
  const [editing, setEditing] = useState(null);
  const [changeQs, setChangeQs] = useState(false);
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
  const toLocal = (v) => { const d = new Date(v); const p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };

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
  const has = (v, f) => !f.trim() || String(v || '').toLowerCase().includes(f.trim().toLowerCase());
  const shownQs = avail.school_questions.filter(q =>
    has(q.subject, qf.subject) && has(q.topic, qf.topic) &&
    (!qf.class_level || q.class_level === qf.class_level) &&
    (!qf.difficulty || q.difficulty === Number(qf.difficulty)));

  const create = () => {
    setMessage('');
    if (!form.opens || !form.closes) return show('error', 'Pick both an opening and a closing time.');
    const waec_picks = Object.entries(picks)
      .filter(([, c]) => Number(c) > 0)
      .map(([topic, c]) => ({ topic, count: Number(c) }));
    setSaving(true);
    axios({ method: editing ? 'put' : 'post', url: `${API}/api/school-exams/${schoolId}${editing ? '/' + editing.id : ''}`, headers: auth().headers, data: {
      title: form.title,
      duration_minutes: Number(form.duration),
      opens_at: new Date(form.opens).toISOString(),
      closes_at: new Date(form.closes).toISOString(),
      shuffle: form.shuffle,
      show_answers: form.show,
      max_attempts: Number(form.attempts),
      lock_enabled: form.lockOn,
      max_leaves: Number(form.leaves),
      leave_grace_seconds: Number(form.grace),
      waec_picks,
      school_question_ids: ids,
      change_questions: !!editing && changeQs
    } })
      .then(res => {
        show('success', editing ? 'Exam updated. Students see the changes the next time they open it.' : res.data.message + ' It is a draft until you publish it.');
        setForm(EMPTY); setPicks({}); setIds([]); setEditing(null); setChangeQs(false);
        loadExams();
      })
      .catch(err => show('error', errText(err)))
      .finally(() => setSaving(false));
  };

  const startEdit = (e) => {
    setMessage('');
    setEditing(e);
    setChangeQs(false);
    setPicks({});
    setIds([]);
    setForm({
      title: e.title, duration: String(e.duration_minutes), opens: toLocal(e.opens_at), closes: toLocal(e.closes_at),
      shuffle: e.shuffle, show: e.show_answers, attempts: String(e.max_attempts),
      lockOn: e.lock_enabled, leaves: String(e.max_leaves), grace: String(e.leave_grace_seconds)
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditing(null); setChangeQs(false); setForm(EMPTY); setPicks({}); setIds([]); };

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
    <Box sx={{ padding: isMobile ? '16px' : '32px max(32px, calc((100% - 900px) / 2))', background: '#F4F6FC', minHeight: '100vh', ...bodyFont }}>
      <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '24px', mb: 3.5, p: isMobile ? '24px 20px' : '36px 44px', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a237e 55%, #1E2A78 100%)', boxShadow: '0 4px 8px rgba(10,10,10,0.15), 0 16px 32px rgba(26,35,126,0.25), 0 32px 64px rgba(26,35,126,0.18)' }}>
        <Box sx={{ position: 'absolute', right: '-30px', top: '-40px', width: '200px', height: '230px', background: '#ff6f00', opacity: 0.92, clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />
        <Box sx={{ position: 'absolute', right: '130px', bottom: '-50px', width: '110px', height: '126px', background: 'rgba(255,255,255,0.10)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />
        <Button size="small" onClick={() => navigate('/schools')} sx={{ position: 'relative', textTransform: 'none', color: '#E4E7F2', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '10px', px: 1.75, mb: 1.5, ...bodyFont, '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.12)' } }}>← Back to schools</Button>
        <Typography sx={{ position: 'relative', color: '#fff', fontWeight: 800, fontSize: isMobile ? '32px' : '42px', lineHeight: 1.1, ...fontStyle }}>Exams</Typography>
        <Typography sx={{ position: 'relative', color: '#E4E7F2', fontSize: isMobile ? '14px' : '16px', mt: 1.25, ...bodyFont }}>Create timed exams, publish them and see the results.</Typography>
      </Box>

      {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}

      <Card sx={cardStyle}>
        <Typography variant="h6" sx={{ ...fontStyle, fontWeight: 700, mb: 2 }}>{editing ? 'Edit exam: ' + editing.title : 'New exam'}</Typography>
        {editing && <Alert severity="info" sx={{ mb: 2 }}>Changes show on the student side the next time students open the exam. A new duration applies only to students who have not started yet.</Alert>}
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

        <Box sx={{ mt: 1, p: 1.5, border: '1px solid #E4E7F2', borderRadius: '12px', background: '#F9FAFE' }}>
          <FormControlLabel control={<Checkbox checked={form.lockOn} onChange={e => setField('lockOn', e.target.checked)} />} label="Lock the exam (log and limit students leaving the exam page)" />
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 1 }}>
            <TextField label="Leaves allowed (1 to 10)" type="number" size="small" disabled={!form.lockOn} value={form.leaves} onChange={e => setField('leaves', e.target.value)} sx={{ width: 200 }} />
            <TextField label="Grace seconds (0 to 60)" type="number" size="small" disabled={!form.lockOn} value={form.grace} onChange={e => setField('grace', e.target.value)} sx={{ width: 200 }} />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>When a student reaches the number of leaves allowed, the exam is submitted automatically. A leave shorter than the grace seconds is not counted. Copy, paste and right-click are blocked and logged.</Typography>
        </Box>

        {editing && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2">This exam has {editing.question_count} questions and {editing.attempt_count} attempts.</Typography>
            <FormControlLabel control={<Checkbox checked={changeQs} disabled={editing.attempt_count > 0} onChange={e => setChangeQs(e.target.checked)} />} label="Replace the questions" />
            {editing.attempt_count > 0 && <Typography variant="body2" color="text.secondary">Students have already started this exam, so its questions are locked. You can still edit the other settings.</Typography>}
          </Box>
        )}
        {(!editing || changeQs) && (<>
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
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 1 }}>
          <TextField label="Subject" size="small" value={qf.subject} onChange={e => setQf(p => ({ ...p, subject: e.target.value }))} sx={{ width: 150 }} />
          <TextField select label="Class" size="small" value={qf.class_level} onChange={e => setQf(p => ({ ...p, class_level: e.target.value }))} InputLabelProps={{ shrink: true }} sx={{ width: 110 }}>
            <MenuItem value="">All</MenuItem>
            {CLASS_LEVELS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField label="Topic" size="small" value={qf.topic} onChange={e => setQf(p => ({ ...p, topic: e.target.value }))} sx={{ width: 170 }} />
          <TextField select label="Difficulty" size="small" value={qf.difficulty} onChange={e => setQf(p => ({ ...p, difficulty: e.target.value }))} InputLabelProps={{ shrink: true }} sx={{ width: 120 }}>
            <MenuItem value="">All</MenuItem>
            {[1, 2, 3].map(d => <MenuItem key={d} value={d}>{DIFF[d]}</MenuItem>)}
          </TextField>
          <Button size="small" variant="outlined" sx={outlineBtn} onClick={() => setQf(NO_QF)}>Clear filters</Button>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
          <Button size="small" variant="outlined" sx={outlineBtn} onClick={() => setIds(prev => Array.from(new Set([...prev, ...shownQs.map(q => q.id)])))}>Select all shown ({shownQs.length})</Button>
          <Button size="small" onClick={() => setIds([])} sx={{ textTransform: 'none', color: '#666' }}>Clear selection ({ids.length})</Button>
        </Box>
        <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
          {shownQs.map(q => (
            <FormControlLabel key={q.id} sx={{ display: 'flex' }}
              control={<Checkbox size="small" checked={ids.includes(q.id)} onChange={() => toggleId(q.id)} />}
              label={`#${q.id}  ${[q.subject, q.class_level, q.topic, DIFF[q.difficulty]].filter(Boolean).join(' · ')}${q.subject || q.class_level || q.topic ? ': ' : ''}${q.stem.length > 100 ? q.stem.slice(0, 100) + '...' : q.stem}`} />
          ))}
        </Box>

        </>)}
        <Typography variant="body2" sx={{ mt: 2, mb: 1, display: (!editing || changeQs) ? 'block' : 'none' }}>Total questions: <b>{total}</b> (1 to 100)</Typography>
        <Button sx={primaryBtn} disabled={saving} onClick={create}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Create exam'}</Button>
        {editing && <Button onClick={cancelEdit} sx={{ ml: 1.5, textTransform: 'none', color: '#666' }}>Cancel edit</Button>}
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
          <Typography variant="body2">{e.lock_enabled ? 'Lock on: ' + e.max_leaves + ' leaves allowed, ' + e.leave_grace_seconds + 's grace' : 'Lock off'}</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
            <Button size="small" variant="outlined" onClick={() => navigate(`/schools/${schoolId}/exams/${e.id}/results`)} sx={outlineBtn}>Results</Button>
            <Button size="small" variant="outlined" onClick={() => startEdit(e)} sx={outlineBtn}>Edit</Button>
            <Button size="small" variant="outlined" onClick={() => setPublished(e, !e.published)} sx={outlineBtn}>{e.published ? 'Unpublish' : 'Publish'}</Button>
            <Button size="small" variant="outlined" color="error" disabled={e.attempt_count > 0} onClick={() => remove(e)} sx={{ textTransform: 'none' }}>Delete</Button>
          </Box>
        </Card>
      ))}
    </Box>
  );
}

export default SchoolExams;
