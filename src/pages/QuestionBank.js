import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import MathText from '../components/MathText';
import { API } from '../config';

const LETTERS = ['A', 'B', 'C', 'D'];
const EMPTY = { stem: '', A: '', B: '', C: '', D: '', correct: 'A', topic: '', difficulty: 2, explanation: '', diagram_url: '' };
const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

function QuestionBank() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [questions, setQuestions] = useState([]);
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

  const load = () => {
    axios.get(`${API}/api/school-questions/${schoolId}?limit=100`, auth())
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

  const cardStyle = { borderRadius: '18px', padding: '24px', border: '1px solid #f0f0f0', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: '24px' };
  const primaryBtn = { backgroundColor: '#1a237e', color: '#fff', borderRadius: '10px', padding: '10px 24px', fontWeight: '700', textTransform: 'none', ...bodyFont, '&:hover': { backgroundColor: '#283593' }, '&.Mui-disabled': { backgroundColor: '#c5cae9', color: '#fff' } };
  const heading = { fontWeight: '800', fontSize: '20px', marginBottom: '12px', ...fontStyle };

  const optionList = (opts, correct) => LETTERS.map(l => (
    <Box key={l} style={{ display: 'flex', gap: '8px', padding: '3px 0', color: l === correct ? '#2e7d32' : '#333', fontWeight: l === correct ? '700' : '400' }}>
      <span>{l}.</span><MathText>{opts?.[l] || ''}</MathText>
    </Box>
  ));

  return (
    <Box style={{ background: '#fafafa', minHeight: '100vh', padding: isMobile ? '36px 20px' : '50px 80px', ...bodyFont }}>
      <Button onClick={() => navigate('/schools')} style={{ textTransform: 'none', color: '#1a237e', marginBottom: '8px' }}>Back to schools</Button>
      <Typography style={{ fontWeight: '800', color: '#0a0a0a', fontSize: isMobile ? '30px' : '38px', marginBottom: '24px', ...fontStyle }}>
        Question Bank
      </Typography>

      {message && (
        <Alert severity={messageType} style={{ marginBottom: '24px', borderRadius: '10px' }} onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}

      <Card elevation={0} style={cardStyle}>
        <Typography style={heading}>{editingId ? `Edit question ${editingId}` : 'New question'}</Typography>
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
          <TextField label="Topic (optional)" value={form.topic} onChange={e => setField('topic', e.target.value)} size="small" style={{ minWidth: '220px' }} />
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
          <Button variant="contained" onClick={handleSave} disabled={saving || uploading || !form.stem.trim()} sx={primaryBtn}>
            {saving ? 'Saving...' : editingId ? 'Update question' : 'Save question'}
          </Button>
          {editingId && <Button onClick={cancelEdit} style={{ textTransform: 'none', color: '#666' }}>Cancel edit</Button>}
        </Box>
      </Card>

      <Typography style={{ fontWeight: '800', fontSize: '22px', marginBottom: '16px', ...fontStyle }}>
        Saved questions ({questions.length})
      </Typography>
      {questions.length === 0 ? (
        <Typography variant="body2" style={{ color: '#999' }}>No questions yet.</Typography>
      ) : questions.map(q => (
        <Card key={q.id} elevation={0} style={cardStyle}>
          <Box style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <Chip label={`#${q.id}`} size="small" />
            {q.topic && <Chip label={q.topic} size="small" style={{ backgroundColor: '#e8eaf6', color: '#1a237e', fontWeight: '700' }} />}
            <Chip label={DIFFICULTY[q.difficulty] || q.difficulty} size="small" />
            {q.in_use && <Chip label="Used in an exam" size="small" style={{ backgroundColor: '#fff3e0', color: '#ff6f00', fontWeight: '700' }} />}
          </Box>
          <Box style={{ fontSize: '16px', marginBottom: '8px' }}><MathText>{q.stem}</MathText></Box>
          {q.diagram_url && <img src={q.diagram_url} alt="diagram" style={{ maxWidth: '100%', maxHeight: '220px', borderRadius: '10px', marginBottom: '8px' }} />}
          {optionList(q.options, q.correct_option)}
          {q.explanation && (
            <Box style={{ marginTop: '8px', color: '#666', fontSize: '14px' }}>Explanation: <MathText>{q.explanation}</MathText></Box>
          )}
          <Box style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
            <Button variant="outlined" disabled={q.in_use} onClick={() => startEdit(q)} style={{ textTransform: 'none', borderRadius: '10px' }}>Edit</Button>
            <Button variant="outlined" color="error" disabled={q.in_use} onClick={() => handleDelete(q)} style={{ textTransform: 'none', borderRadius: '10px' }}>Delete</Button>
          </Box>
        </Card>
      ))}
    </Box>
  );
}

export default QuestionBank;
