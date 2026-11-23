import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import MathText from '../components/MathText';
import { API } from '../config';

const LETTERS = ['A', 'B', 'C', 'D'];
const CLASS_LEVELS = ['JSS1', 'JSS2', 'JSS3', 'SS1', 'SS2', 'SS3'];
const EMPTY = { stem: '', A: '', B: '', C: '', D: '', correct: 'A', subject: '', category: '', class_level: '', topic: '', difficulty: 2, explanation: '', diagram_url: '' };
const NO_FILTERS = { subject: '', category: '', class_level: '', topic: '', difficulty: '' };
const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

function QuestionBank() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const fontStyle = { fontFamily: "'Space Grotesk', sans-serif" };
  const bodyFont = { fontFamily: "'Inter', sans-serif" };
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const show = (type, text) => { setMessageType(type); setMessage(text); };
  const errText = (err) => err.response?.data?.error || 'Something went wrong.';
  const setField = (name, value) => setForm(prev => ({ ...prev, [name]: value }));

  const load = (f = filters) => {
    const params = new URLSearchParams({ limit: '100' });
    Object.entries(f).forEach(([k, v]) => { if (String(v).trim()) params.set(k, String(v).trim()); });
    axios.get(`${API}/api/school-questions/${schoolId}?${params.toString()}`, auth())
      .then(res => setQuestions(res.data))
      .catch(err => show('error', errText(err)));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [schoolId]);

  const handleImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('image', file);
      const res = await axios.post(`${API}/api/school-questions/${schoolId}/image`, data, auth());
      setField('diagram_url', res.data.url);
    } catch (err) {
      show('error', errText(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    const body = {
      stem: form.stem,
      options: { A: form.A, B: form.B, C: form.C, D: form.D },
      correct_option: form.correct,
      topic: form.topic,
      subject: form.subject,
      category: form.category,
      class_level: form.class_level,
      difficulty: form.difficulty,
      explanation: form.explanation,
      diagram_url: form.diagram_url
    };
    setSaving(true);
    try {
      if (editingId) {
        await axios.put(`${API}/api/school-questions/${schoolId}/${editingId}`, body, auth());
        show('success', 'Question updated!');
      } else {
        await axios.post(`${API}/api/school-questions/${schoolId}`, body, auth());
        show('success', 'Question saved!');
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      show('error', errText(err));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (q) => {
    setEditingId(q.id);
    setForm({
      stem: q.stem || '',
      A: q.options?.A || '', B: q.options?.B || '', C: q.options?.C || '', D: q.options?.D || '',
      correct: q.correct_option || 'A',
      topic: q.topic || '',
      subject: q.subject || '',
      category: q.category || '',
      class_level: q.class_level || '',
      difficulty: q.difficulty || 2,
      explanation: q.explanation || '',
      diagram_url: q.diagram_url || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditingId(null); setForm(EMPTY); };

  const handleDelete = async (q) => {
    if (!window.confirm('Delete this question? This cannot be undone.')) return;
    try {
      await axios.delete(`${API}/api/school-questions/${schoolId}/${q.id}`, auth());
      show('success', 'Question deleted.');
      if (editingId === q.id) cancelEdit();
      load();
    } catch (err) {
      show('error', errText(err));
    }
  };

  const cardStyle = { borderRadius: '20px', padding: '26px', marginBottom: '26px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', background: '#fff', boxShadow: '0 1px 2px rgba(26,35,126,0.06), 0 6px 16px rgba(26,35,126,0.08), 0 16px 32px rgba(26,35,126,0.06)', transition: 'transform 0.25s ease, box-shadow 0.25s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 2px 4px rgba(26,35,126,0.08), 0 12px 24px rgba(26,35,126,0.12), 0 24px 48px rgba(26,35,126,0.10)' } };
  const primaryBtn = { backgroundColor: '#ff6f00', color: '#fff', borderRadius: '12px', padding: '10px 26px', fontWeight: '700', textTransform: 'none', boxShadow: '0 4px 0 #B45309, 0 8px 16px rgba(255,111,0,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease', ...bodyFont, '&:hover': { backgroundColor: '#F59E0B', transform: 'translateY(-2px)' }, '&:active': { transform: 'translateY(3px)', boxShadow: '0 1px 0 #B45309' }, '&.Mui-disabled': { backgroundColor: '#E4E7F2', color: '#9aa0b8', boxShadow: 'none' } };
  const outlineBtn = { textTransform: 'none', fontWeight: 600, borderRadius: '10px', color: '#1a237e', borderColor: '#1a237e', '&:hover': { backgroundColor: '#1a237e', color: '#fff', borderColor: '#1a237e' } };
  const heading = { fontWeight: '800', fontSize: '20px', marginBottom: '12px', ...fontStyle };

  const optionList = (opts, correct) => LETTERS.map(l => (
    <Box key={l} style={{ display: 'flex', gap: '8px', padding: '3px 0', color: l === correct ? '#2e7d32' : '#333', fontWeight: l === correct ? '700' : '400' }}>
      <span>{l}.</span><MathText>{opts?.[l] || ''}</MathText>
    </Box>
  ));

  return (
    <Box style={{ background: '#F4F6FC', minHeight: '100vh', padding: isMobile ? '36px 20px' : '50px max(40px, calc((100% - 900px) / 2))', ...bodyFont }}>
      <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '24px', mb: 3.5, p: isMobile ? '24px 20px' : '36px 44px', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a237e 55%, #1E2A78 100%)', boxShadow: '0 4px 8px rgba(10,10,10,0.15), 0 16px 32px rgba(26,35,126,0.25), 0 32px 64px rgba(26,35,126,0.18)' }}>
        <Box sx={{ position: 'absolute', right: '-30px', top: '-40px', width: '200px', height: '230px', background: '#ff6f00', opacity: 0.92, clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />
        <Box sx={{ position: 'absolute', right: '130px', bottom: '-50px', width: '110px', height: '126px', background: 'rgba(255,255,255,0.10)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />
      <Button size="small" onClick={() => navigate('/schools')} sx={{ position: 'relative', textTransform: 'none', color: '#E4E7F2', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '10px', px: 1.75, mb: 1.5, ...bodyFont, '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.12)' } }}>← Back to schools</Button>
        <Typography sx={{ position: 'relative', color: '#fff', fontWeight: 800, fontSize: isMobile ? '32px' : '42px', lineHeight: 1.1, ...fontStyle }}>Question Bank</Typography>
        <Typography sx={{ position: 'relative', color: '#E4E7F2', fontSize: isMobile ? '14px' : '16px', mt: 1.25, ...bodyFont }}>Write, edit and organise this school's own exam questions.</Typography>
      </Box>

      {message && (
        <Alert severity={messageType} style={{ marginBottom: '24px', borderRadius: '10px' }} onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}

      <Card elevation={0} sx={cardStyle}>
        <Typography style={heading}>{editingId ? `Edit question ${editingId}` : 'New question'}</Typography>
        {editingId && questions.some(x => x.id === editingId && x.in_use) && (
          <Alert severity="info" sx={{ mb: 2 }}>This question is used in an exam. Wording changes show to students the next time they open it. The correct answer can only be changed while no student has answered it. Changing what an option means after students have answered will make their marks unreliable.</Alert>
        )}
        <Typography variant="body2" style={{ color: '#999', marginBottom: '16px' }}>
          Write math between dollar signs, for example $x^2 + 3x - 4 = 0$ or $\frac{'{a}{b}'}$.
        </Typography>
        <TextField fullWidth multiline minRows={3} label="Question" value={form.stem} onChange={e => setField('stem', e.target.value)} margin="dense" />
        {LETTERS.map(l => (
          <TextField key={l} fullWidth label={`Option ${l}`} value={form[l]} onChange={e => setField(l, e.target.value)} margin="dense" size="small" />
        ))}
        <Box style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
          <TextField select label="Correct option" value={form.correct} onChange={e => setField('correct', e.target.value)} size="small" style={{ minWidth: '150px' }}>
            {LETTERS.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
          </TextField>
          <TextField select label="Difficulty" value={form.difficulty} onChange={e => setField('difficulty', Number(e.target.value))} size="small" style={{ minWidth: '150px' }}>
            {[1, 2, 3].map(d => <MenuItem key={d} value={d}>{DIFFICULTY[d]}</MenuItem>)}
          </TextField>
          <TextField label="Subject" value={form.subject} onChange={e => setField('subject', e.target.value)} size="small" style={{ minWidth: '200px' }} />
          <TextField label="Category" value={form.category} onChange={e => setField('category', e.target.value)} size="small" style={{ minWidth: '200px' }} />
          <TextField select label="Class" value={form.class_level} onChange={e => setField('class_level', e.target.value)} size="small" style={{ minWidth: '150px' }}>
            {CLASS_LEVELS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField label="Topic" value={form.topic} onChange={e => setField('topic', e.target.value)} size="small" style={{ minWidth: '220px' }} />
        </Box>
        <TextField fullWidth multiline minRows={2} label="Explanation (optional)" value={form.explanation} onChange={e => setField('explanation', e.target.value)} margin="normal" />

        <Box style={{ marginBottom: '16px' }}>
          <Button component="label" variant="outlined" disabled={uploading} style={{ textTransform: 'none', borderColor: '#1a237e', color: '#1a237e', borderRadius: '10px' }}>
            {uploading ? 'Uploading...' : form.diagram_url ? 'Replace diagram' : 'Add diagram (optional)'}
            <input type="file" accept="image/*" hidden onChange={handleImage} />
          </Button>
          {form.diagram_url && (
            <Button onClick={() => setField('diagram_url', '')} style={{ textTransform: 'none', color: '#f44336', marginLeft: '8px' }}>Remove diagram</Button>
          )}
          {form.diagram_url && (
            <Box style={{ marginTop: '12px' }}>
              <img src={form.diagram_url} alt="diagram" style={{ maxWidth: '100%', maxHeight: '240px', borderRadius: '10px' }} />
            </Box>
          )}
        </Box>

        {form.stem.trim() && (
          <Box style={{ background: '#f5f7ff', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
            <Typography variant="body2" style={{ color: '#666', marginBottom: '8px', fontWeight: '600' }}>Preview</Typography>
            <Box style={{ fontSize: '16px', marginBottom: '8px' }}><MathText>{form.stem}</MathText></Box>
            {optionList({ A: form.A, B: form.B, C: form.C, D: form.D }, form.correct)}
          </Box>
        )}

        <Box style={{ display: 'flex', gap: '12px' }}>
          <Button variant="contained" onClick={handleSave} disabled={saving || uploading || !form.stem.trim() || !form.subject.trim() || !form.category.trim() || !form.class_level || !form.topic.trim()} sx={primaryBtn}>
            {saving ? 'Saving...' : editingId ? 'Update question' : 'Save question'}
          </Button>
          {editingId && <Button onClick={cancelEdit} style={{ textTransform: 'none', color: '#666' }}>Cancel edit</Button>}
        </Box>
      </Card>

      <Box style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
        <TextField label="Subject" size="small" value={filters.subject} onChange={e => setFilters(p => ({ ...p, subject: e.target.value }))} />
        <TextField label="Category" size="small" value={filters.category} onChange={e => setFilters(p => ({ ...p, category: e.target.value }))} />
        <TextField select label="Class" value={filters.class_level} onChange={e => setFilters(p => ({ ...p, class_level: e.target.value }))} size="small" style={{ minWidth: '120px' }} InputLabelProps={{ shrink: true }}>
          <MenuItem value="">All</MenuItem>
          {CLASS_LEVELS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField label="Topic" size="small" value={filters.topic} onChange={e => setFilters(p => ({ ...p, topic: e.target.value }))} />
        <TextField select label="Difficulty" value={filters.difficulty} onChange={e => setFilters(p => ({ ...p, difficulty: e.target.value }))} size="small" style={{ minWidth: '120px' }} InputLabelProps={{ shrink: true }}>
          <MenuItem value="">All</MenuItem>
          {[1, 2, 3].map(d => <MenuItem key={d} value={d}>{DIFFICULTY[d]}</MenuItem>)}
        </TextField>
        <Button variant="outlined" onClick={() => load(filters)} sx={outlineBtn}>Apply filters</Button>
        <Button onClick={() => { setFilters(NO_FILTERS); load(NO_FILTERS); }} style={{ textTransform: 'none', color: '#666' }}>Clear</Button>
      </Box>
      <Typography style={{ fontWeight: '800', fontSize: '22px', marginBottom: '16px', ...fontStyle }}>
        Saved questions ({questions.length})
      </Typography>
      {questions.length === 0 ? (
        <Typography variant="body2" style={{ color: '#999' }}>No questions yet.</Typography>
      ) : questions.map(q => (
        <Card key={q.id} elevation={0} sx={cardStyle}>
          <Box style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <Chip label={`#${q.id}`} size="small" />
            {q.subject && <Chip label={q.subject} size="small" style={{ backgroundColor: '#1a237e', color: '#fff', fontWeight: '700' }} />}
            {q.class_level && <Chip label={q.class_level} size="small" />}
            {q.category && <Chip label={q.category} size="small" />}
            {q.topic && <Chip label={q.topic} size="small" style={{ backgroundColor: '#e8eaf6', color: '#1a237e', fontWeight: '700' }} />}
            <Chip label={DIFFICULTY[q.difficulty] || q.difficulty} size="small" />
            {q.in_use && <Chip label="Used in an exam" size="small" style={{ backgroundColor: '#fff3e0', color: '#ff6f00', fontWeight: '700' }} />}
          </Box>
          <Box style={{ fontSize: '16px', marginBottom: '8px' }}><MathText>{q.stem}</MathText></Box>
          {q.diagram_url && <img src={q.diagram_url} alt="diagram" style={{ maxWidth: '100%', maxHeight: '220px', borderRadius: '10px', marginBottom: '8px' }} />}
          {optionList(q.options, q.correct_option)}
          {q.explanation && (
            <Box style={{ marginTop: '8px', color: '#666', fontSize: '14px', whiteSpace: 'pre-line' }}>Explanation: <MathText>{q.explanation}</MathText></Box>
          )}
          <Box style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
            <Button variant="outlined" onClick={() => startEdit(q)} sx={outlineBtn}>Edit</Button>
            <Button variant="outlined" color="error" disabled={q.in_use} onClick={() => handleDelete(q)} style={{ textTransform: 'none', borderRadius: '10px' }}>Delete</Button>
          </Box>
        </Card>
      ))}
    </Box>
  );
}

export default QuestionBank;
