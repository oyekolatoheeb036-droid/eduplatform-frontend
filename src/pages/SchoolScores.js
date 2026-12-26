import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, MenuItem, TextField, Typography } from '@mui/material';
import { useAuth } from '../AuthContext';
import { API } from '../config';
import SignaturePanel from './SignaturePanel';

function SchoolScores() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [isAdmin, setIsAdmin] = useState(user?.role === 'admin');
  const [pick, setPick] = useState({ class_name: '', subject_id: '', term: 1, academic_session: '2026/2027' });
  const [sheet, setSheet] = useState(null);
  const [edits, setEdits] = useState({});
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err, who) => setMsg({ type: 'error', text: (who ? who + ': ' : '') + (err.response?.data?.error || 'Something went wrong.') });

  useEffect(() => {
    axios.get(`${base}/students`, auth())
      .then(res => setClasses([...new Set(res.data.map(s => s.class_name).filter(Boolean))])).catch(e => fail(e));
    axios.get(`${base}/subjects`, auth()).then(res => setSubjects(res.data)).catch(e => fail(e));
    axios.get(`${API}/api/schools/mine`, auth())
      .then(res => {
        if (res.data.some(s => String(s.id) === schoolId && s.role === 'school_admin')) setIsAdmin(true);
      }).catch(e => fail(e));
    // eslint-disable-next-line
  }, [schoolId]);

  const change = (key) => (e) => {
    setPick({ ...pick, [key]: e.target.value });
    setSheet(null);
    setEdits({});
  };

  const load = async () => {
    try {
      const res = await axios.get(`${base}/scores`, { ...auth(), params: pick });
      setSheet(res.data);
      setEdits({});
      return true;
    } catch (err) { setSheet(null); fail(err); return false; }
  };

  const type = (id, key) => (e) => setEdits({ ...edits, [id]: { ...edits[id], [key]: e.target.value } });

  const save = async () => {
    for (const [id, fields] of Object.entries(edits)) {
      try {
        await axios.put(`${base}/scores`, {
          student_id: Number(id),
          subject_id: sheet.subject.id,
          term: sheet.term,
          academic_session: sheet.academic_session,
          ...fields
        }, auth());
      } catch (err) {
        return fail(err, sheet.students.find(s => s.student_id === Number(id))?.name);
      }
    }
    if (await load()) setMsg({ type: 'success', text: 'Scores saved!' });
  };

  const setLock = async (locked) => {
    try {
      const res = await axios.put(`${base}/term-locks`, { term: sheet.term, academic_session: sheet.academic_session, locked }, auth());
      setSheet({ ...sheet, locked });
      setMsg({ type: 'success', text: res.data.message });
    } catch (err) { fail(err); }
  };

  const heading = { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 };
  const readOnly = sheet?.locked && !isAdmin;
  const hasTheory = sheet?.exam && sheet.exam.theory_max > 0;
  const value = (s, key) => edits[s.student_id]?.[key] ?? s[key] ?? '';
  const show = (v) => v ?? '-';

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto', p: 2, fontFamily: "'Inter', sans-serif" }}>
      <Button onClick={() => navigate('/schools')}>Back to schools</Button>
      <Typography variant="h5" sx={{ ...heading, my: 1 }}>Scores</Typography>
      <SignaturePanel schoolId={schoolId} />
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}

      <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
        <TextField fullWidth select label="Class" value={pick.class_name} onChange={change('class_name')} sx={{ mb: 2 }}>
          {classes.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField fullWidth select label="Subject" value={pick.subject_id} onChange={change('subject_id')} sx={{ mb: 2 }}>
          {subjects.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
        </TextField>
        <TextField fullWidth select label="Term" value={pick.term} onChange={change('term')} sx={{ mb: 2 }}>
          <MenuItem value={1}>First term</MenuItem>
          <MenuItem value={2}>Second term</MenuItem>
          <MenuItem value={3}>Third term</MenuItem>
        </TextField>
        <TextField fullWidth label="Session" value={pick.academic_session} onChange={change('academic_session')} sx={{ mb: 2 }} />
        <Button variant="contained" onClick={() => { setMsg(null); load(); }}>Show students</Button>
      </Card>

      {sheet && (
        <>
          {sheet.locked && <Alert severity="warning" sx={{ mb: 2 }}>This term is locked.</Alert>}
          {!sheet.exam && <Alert severity="info" sx={{ mb: 2 }}>No exam is linked yet, so only CA can be entered.</Alert>}
          {isAdmin && (
            <Button onClick={() => setLock(!sheet.locked)} sx={{ mb: 1 }}>{sheet.locked ? 'Unlock term' : 'Lock term (all classes)'}</Button>
          )}
          {sheet.students.length === 0 && <Typography>No students for this class and subject.</Typography>}
          {sheet.students.map(s => (
            <Card key={s.student_id} sx={{ p: 2, borderRadius: 3, mb: 1 }}>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>{s.name}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField size="small" type="number" label={`CA / ${sheet.ca_max}`} disabled={readOnly}
                  value={value(s, 'ca_score')} onChange={type(s.student_id, 'ca_score')} />
                {hasTheory && (
                  <TextField size="small" type="number" label={`Theory / ${sheet.exam.theory_max}`} disabled={readOnly}
                    value={value(s, 'theory_score')} onChange={type(s.student_id, 'theory_score')} />
                )}
              </Box>
              <Typography variant="body2">
                Objective: {show(s.objective_score)}. Exam: {show(s.exam_score)}. Total: {show(s.total)}.
              </Typography>
            </Card>
          ))}
          {sheet.students.length > 0 && !readOnly && (
            <Button variant="contained" onClick={save} disabled={Object.keys(edits).length === 0}>Save scores</Button>
          )}
        </>
      )}
    </Box>
  );
}

export default SchoolScores;
