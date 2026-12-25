import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Checkbox, Chip, FormControlLabel, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

const EMPTY = { title: '', duration: '60', opens: '', closes: '', shuffle: true, show: 'after_submit', attempts: '1', lockOn: false, leaves: '3', grace: '10', subjectId: '', className: '', term: '1', session: '2026/2027', objMax: '', theoryMax: '' };
const CLASS_LEVELS = ['JSS1', 'JSS2', 'JSS3', 'SS1', 'SS2', 'SS3'];
const DIFF = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const NO_QF = { subject: '', class_level: '', topic: '', difficulty: '' };
const primaryBtn = { backgroundColor: '#ff6f00', color: '#fff', borderRadius: '12px', px: 3, textTransform: 'none', fontWeight: 700, boxShadow: '0 4px 0 #B45309, 0 8px 16px rgba(255,111,0,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease', '&:hover': { backgroundColor: '#F59E0B', transform: 'translateY(-2px)' }, '&:active': { transform: 'translateY(3px)', boxShadow: '0 1px 0 #B45309' }, '&.Mui-disabled': { backgroundColor: '#E4E7F2', color: '#9aa0b8', boxShadow: 'none' } };
const cardStyle = { borderRadius: '20px', padding: '24px', marginBottom: '22px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', background: '#fff', boxShadow: '0 1px 2px rgba(26,35,126,0.06), 0 6px 16px rgba(26,35,126,0.08), 0 16px 32px rgba(26,35,126,0.06)', transition: 'transform 0.25s ease, box-shadow 0.25s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 2px 4px rgba(26,35,126,0.08), 0 12px 24px rgba(26,35,126,0.12), 0 24px 48px rgba(26,35,126,0.10)' } };
const outlineBtn = { textTransform: 'none', fontWeight: 600, borderRadius: '10px', color: '#1a237e', borderColor: '#1a237e', '&:hover': { backgroundColor: '#1a237e', color: '#fff', borderColor: '#1a237e' } };

const SectionHead = ({ n, title, sub }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
    <Box sx={{ width: 32, height: 32, borderRadius: '50%', background: '#ff6f00', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '15px', flexShrink: 0, fontFamily: "'Space Grotesk', sans-serif" }}>{n}</Box>
    <Box>
      <Typography sx={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: '18px', color: '#1a237e', lineHeight: 1.2 }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary">{sub}</Typography>
    </Box>
  </Box>
);

const Stat = ({ label, value, accent }) => (
  <Box sx={{ background: '#F6F7FC', border: '1px solid #E4E7F2', borderRadius: '12px', p: '10px 14px' }}>
    <Typography sx={{ fontSize: '12px', color: '#666', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</Typography>
    <Typography sx={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: '20px', color: accent || '#1a237e' }}>{value}</Typography>
  </Box>
);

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

  const [report, setReport] = useState({ subjects: [], classes: [], examMax: null });
  useEffect(() => {
    const base = API + '/api/school-report/' + schoolId;
    Promise.all([
      axios.get(base + '/subjects', auth()),
      axios.get(base + '/students', auth()),
      axios.get(base + '/settings', auth())
    ])
      .then(([sub, stu, set]) => setReport({
        subjects: sub.data,
        classes: [...new Set(stu.data.map(s => s.class_name).filter(Boolean))],
        examMax: set.data.exam_max
      }))
      .catch(err => show('error', errText(err)));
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
      ...(form.subjectId ? {
        subject_id: form.subjectId,
        class_name: form.className,
        term: Number(form.term),
        academic_session: form.session,
        objective_max: form.objMax,
        theory_max: form.theoryMax
      } : {}),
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
      lockOn: e.lock_enabled, leaves: String(e.max_leaves), grace: String(e.leave_grace_seconds),
      subjectId: e.subject_id || '', className: e.class_name || '', term: String(e.term || 1),
      session: e.academic_session || '2026/2027', objMax: String(e.objective_max ?? ''), theoryMax: String(e.theory_max ?? '')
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

      <Card sx={{ ...cardStyle, overflow: 'visible', '&:hover': { transform: 'none', boxShadow: cardStyle.boxShadow } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
          <Typography sx={{ ...fontStyle, fontWeight: 800, fontSize: '24px', color: '#1a237e' }}>{editing ? 'Edit exam: ' + editing.title : 'Create a new exam'}</Typography>
          {editing && <Chip size="small" label={editing.published ? 'Published' : 'Draft'} color={editing.published ? 'success' : 'default'} />}
        </Box>
        {editing && <Alert severity="info" sx={{ mb: 2.5 }}>Changes show on the student side the next time students open the exam. A new duration applies only to students who have not started yet.</Alert>}

        <SectionHead n={1} title="Exam details" sub="Name the exam and set how long students have." />
        <TextField label="Exam title" fullWidth size="small" value={form.title} onChange={e => setField('title', e.target.value)} sx={{ mb: 2 }} />
        <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 2 }}>
          <TextField label="Duration (minutes)" type="number" size="small" value={form.duration} onChange={e => setField('duration', e.target.value)} />
          <TextField label="Attempts per student" type="number" size="small" value={form.attempts} onChange={e => setField('attempts', e.target.value)} />
          <TextField select label="Show answers" size="small" value={form.show} onChange={e => setField('show', e.target.value)}>
            <MenuItem value="after_submit">After submit</MenuItem>
            <MenuItem value="after_close">After exam closes</MenuItem>
          </TextField>
        </Box>

        <Box sx={{ borderTop: '1px solid #EEF0F8', my: 3 }} />
        <Typography sx={{ fontWeight: 700, color: '#1a237e', mb: 1.5 }}>Report sheet (optional)</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 2 }}>
          <TextField select label="Subject" size="small" value={form.subjectId} onChange={e => setField('subjectId', e.target.value)}>
            <MenuItem value="">Not linked</MenuItem>
            {report.subjects.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
          </TextField>
          {form.subjectId && (
            <>
              <TextField select label="Class" size="small" value={form.className} onChange={e => setField('className', e.target.value)}>
                {[...new Set([...report.classes, form.className].filter(Boolean))].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <TextField select label="Term" size="small" value={form.term} onChange={e => setField('term', e.target.value)}>
                <MenuItem value="1">First term</MenuItem>
                <MenuItem value="2">Second term</MenuItem>
                <MenuItem value="3">Third term</MenuItem>
              </TextField>
              <TextField label="Session" size="small" value={form.session} onChange={e => setField('session', e.target.value)} />
              <TextField label="Objective marks" type="number" size="small" value={form.objMax} onChange={e => setField('objMax', e.target.value)} />
              <TextField label="Theory marks" type="number" size="small" value={form.theoryMax} onChange={e => setField('theoryMax', e.target.value)}
                helperText={'Objective + theory = ' + (report.examMax ?? 'exam total')} />
            </>
          )}
        </Box>

        <Box sx={{ borderTop: '1px solid #EEF0F8', my: 3 }} />
        <SectionHead n={2} title="Schedule" sub="Students can only start between these two times." />
        <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: 2 }}>
          <Box><Typography variant="body2" sx={{ mb: 0.5, fontWeight: 600, color: '#1a237e' }}>Opens</Typography><TextField type="datetime-local" size="small" fullWidth value={form.opens} onChange={e => setField('opens', e.target.value)} /></Box>
          <Box><Typography variant="body2" sx={{ mb: 0.5, fontWeight: 600, color: '#1a237e' }}>Closes</Typography><TextField type="datetime-local" size="small" fullWidth value={form.closes} onChange={e => setField('closes', e.target.value)} /></Box>
        </Box>

        <Box sx={{ borderTop: '1px solid #EEF0F8', my: 3 }} />
        <SectionHead n={3} title="Exam rules" sub="Question order and anti-cheating protection." />
        <FormControlLabel control={<Checkbox checked={form.shuffle} onChange={e => setField('shuffle', e.target.checked)} />} label="Shuffle questions for each student" />
        <Box sx={{ mt: 1, p: 2, border: '1px solid #E4E7F2', borderRadius: '14px', background: '#F9FAFE' }}>
          <FormControlLabel control={<Checkbox checked={form.lockOn} onChange={e => setField('lockOn', e.target.checked)} />} label="Lock the exam (log and limit students leaving the exam page)" />
          <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: 2, mt: 1.5 }}>
            <TextField label="Leaves allowed" type="number" size="small" disabled={!form.lockOn} value={form.leaves} onChange={e => setField('leaves', e.target.value)} helperText="From 1 to 10" />
            <TextField label="Grace seconds" type="number" size="small" disabled={!form.lockOn} value={form.grace} onChange={e => setField('grace', e.target.value)} helperText="From 0 to 60" />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>When a student reaches the number of leaves allowed, the exam is submitted automatically. A leave shorter than the grace seconds is not counted. Copy, paste and right-click are blocked and logged.</Typography>
        </Box>

        <Box sx={{ borderTop: '1px solid #EEF0F8', my: 3 }} />
        <SectionHead n={4} title="Questions" sub="Draw from the WAEC bank, pick your own questions, or both." />
        {editing && (
          <Box sx={{ mb: 2, p: 2, borderRadius: '14px', background: '#F6F7FC', border: '1px solid #E4E7F2' }}>
            <Typography variant="body2">This exam has {editing.question_count} questions and {editing.attempt_count} attempts.</Typography>
            <FormControlLabel control={<Checkbox checked={changeQs} disabled={editing.attempt_count > 0} onChange={e => setChangeQs(e.target.checked)} />} label="Replace the questions" />
            {editing.attempt_count > 0 && <Typography variant="body2" color="text.secondary">Students have already started this exam, so its questions are locked. You can still edit the other settings.</Typography>}
          </Box>
        )}
        {(!editing || changeQs) && (<>
          <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 0.5 }}>WAEC questions (drawn at random)</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Type how many questions you want from each topic. The line under each box shows how many the bank has.</Typography>
          {avail.waec_topics.length === 0 && <Typography variant="body2" color="text.secondary">No WAEC topics found.</Typography>}
          <Box sx={{ maxHeight: 340, overflowY: 'auto', border: '1px solid #E4E7F2', borderRadius: '12px', p: 1.5, background: '#FAFBFF', mb: 3 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 1.5 }}>
              {avail.waec_topics.map(t => (
                <TextField key={t.topic} label={t.topic} type="number" size="small" inputProps={{ min: 0, max: t.count }}
                  helperText={t.count + ' available'} sx={{ background: '#fff' }}
                  value={picks[t.topic] || ''} onChange={e => setPicks(prev => ({ ...prev, [t.topic]: e.target.value }))} />
              ))}
            </Box>
          </Box>

          <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 0.5 }}>This school's own questions</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Filter the question bank, then tick the questions you want or select everything shown.</Typography>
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
          <Box sx={{ maxHeight: 440, overflowY: 'auto', border: '1px solid #E4E7F2', borderRadius: '12px', p: 1.5, background: '#FAFBFF' }}>
            {shownQs.length === 0 && avail.school_questions.length > 0 && <Typography variant="body2" color="text.secondary">No questions match these filters.</Typography>}
            {shownQs.map(q => (
              <FormControlLabel key={q.id} sx={{ display: 'flex', alignItems: 'flex-start', m: 0, mb: 0.5, p: 0.5, borderRadius: '10px', '&:hover': { background: '#F0F2FB' } }}
                control={<Checkbox size="small" checked={ids.includes(q.id)} onChange={() => toggleId(q.id)} />}
                label={<Box sx={{ py: 0.5, width: '100%' }}>
                  <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center', mb: 0.5 }}>
                    <Chip size="small" label={'#' + q.id} />
                    {q.subject && <Chip size="small" label={q.subject} sx={{ bgcolor: '#1a237e', color: '#fff', fontWeight: 700 }} />}
                    {q.class_level && <Chip size="small" label={q.class_level} />}
                    {q.topic && <Chip size="small" label={q.topic} sx={{ bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 700 }} />}
                    <Chip size="small" label={DIFF[q.difficulty] || q.difficulty} />
                  </Box>
                  <Box sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: '15px' }}><MathText>{q.stem}</MathText></Box>
                </Box>} />
            ))}
          </Box>
        </>)}

        <Box sx={{ position: 'sticky', bottom: 0, zIndex: 3, mt: 3, p: 2, borderRadius: '16px', background: '#fff', border: '1px solid #E4E7F2', boxShadow: '0 -4px 16px rgba(26,35,126,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
          <Box>
            <Typography sx={{ ...fontStyle, fontWeight: 800, fontSize: '20px', color: '#1a237e' }}>{(!editing || changeQs) ? total + (total === 1 ? ' question' : ' questions') : editing.question_count + ' questions (unchanged)'}</Typography>
            <Typography variant="body2" color="text.secondary">{(!editing || changeQs) ? waecTotal + ' from WAEC, ' + ids.length + ' from this school (1 to 100 allowed)' : 'Tick "Replace the questions" above to change them'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {editing && <Button onClick={cancelEdit} sx={{ textTransform: 'none', color: '#666' }}>Cancel edit</Button>}
            <Button sx={primaryBtn} disabled={saving} onClick={create}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Create exam'}</Button>
          </Box>
        </Box>
      </Card>

      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1.5 }}>
        <Typography sx={{ ...fontStyle, fontWeight: 800, fontSize: '22px', color: '#1a237e' }}>Your exams</Typography>
        <Typography variant="body2" color="text.secondary">({exams.length})</Typography>
      </Box>
      {exams.length === 0 && <Typography variant="body2" color="text.secondary">No exams yet. Create your first one above.</Typography>}
      {exams.map(e => (
        <Card key={e.id} sx={cardStyle}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 1.5 }}>
            <Typography sx={{ ...fontStyle, fontWeight: 800, fontSize: '19px', color: '#1a237e' }}>{e.title}</Typography>
            <Chip size="small" label={e.published ? 'Published' : 'Draft'} color={e.published ? 'success' : 'default'} />
            {e.lock_enabled && <Chip size="small" label="Locked" sx={{ bgcolor: '#fff3e0', color: '#b34700', fontWeight: 700 }} />}
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: 1.5, mb: 1.5 }}>
            <Stat label="Join code" value={e.join_code} accent="#ff6f00" />
            <Stat label="Questions" value={e.question_count} />
            <Stat label="Duration" value={e.duration_minutes + ' min'} />
            <Stat label="Attempts" value={e.attempt_count} />
          </Box>
          <Typography variant="body2">Opens: {when(e.opens_at)}</Typography>
          <Typography variant="body2">Closes: {when(e.closes_at)}</Typography>
          {e.lock_enabled && <Typography variant="body2" color="text.secondary">Lock on: {e.max_leaves} leaves allowed, {e.leave_grace_seconds}s grace</Typography>}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
            <Button size="small" variant="outlined" onClick={() => navigate('/schools/' + schoolId + '/exams/' + e.id + '/results')} sx={outlineBtn}>Results</Button>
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
