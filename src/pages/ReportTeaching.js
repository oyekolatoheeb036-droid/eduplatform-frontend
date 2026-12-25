import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Button, Card, MenuItem, TextField, Typography } from '@mui/material';
import { API } from '../config';

const EMPTY = { teacher_id: '', subject_id: '', class_name: '' };

function ReportTeaching({ schoolId }) {
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const load = () => axios.get(`${base}/teaching`, auth()).then(res => setRows(res.data)).catch(fail);

  useEffect(() => {
    axios.get(`${API}/api/schools/${schoolId}/members`, auth())
      .then(res => setTeachers(res.data.filter(m => m.role === 'teacher'))).catch(fail);
    axios.get(`${base}/subjects`, auth()).then(res => setSubjects(res.data)).catch(fail);
    axios.get(`${base}/students`, auth())
      .then(res => setClasses([...new Set(res.data.map(s => s.class_name).filter(Boolean))])).catch(fail);
    load();
    // eslint-disable-next-line
  }, [schoolId]);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const add = async () => {
    try {
      const res = await axios.post(`${base}/teaching`, form, auth());
      setMsg({ type: 'success', text: res.data.message });
      setForm({ ...form, subject_id: '' });
      load();
    } catch (err) { fail(err); }
  };

  const remove = async (r) => {
    if (!window.confirm(`Remove ${r.teacher_name} from ${r.subject_name}, ${r.class_name}?`)) return;
    try {
      const res = await axios.delete(`${base}/teaching/${r.id}`, auth());
      setMsg({ type: 'success', text: res.data.message });
      load();
    } catch (err) { fail(err); }
  };

  return (
    <>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
      <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
        <TextField fullWidth select label="Teacher" value={form.teacher_id} onChange={change('teacher_id')} sx={{ mb: 2 }}>
          {teachers.map(t => <MenuItem key={t.id} value={t.id}>{t.name} ({t.email})</MenuItem>)}
        </TextField>
        <TextField fullWidth select label="Subject" value={form.subject_id} onChange={change('subject_id')} sx={{ mb: 2 }}>
          {subjects.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
        </TextField>
        <TextField fullWidth label="Class" value={form.class_name} onChange={change('class_name')}
          inputProps={{ maxLength: 50, list: 'class-names' }} sx={{ mb: 2 }} />
        <datalist id="class-names">{classes.map(c => <option key={c} value={c} />)}</datalist>
        <Button variant="contained" onClick={add}>Assign teacher</Button>
      </Card>

      {rows.length === 0 && <Typography>No assignments yet.</Typography>}
      {rows.map(r => (
        <Card key={r.id} sx={{ p: 2, borderRadius: 3, mb: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>{r.class_name}: {r.subject_name}</Typography>
          <Typography variant="body2">{r.teacher_name}</Typography>
          <Button size="small" color="error" onClick={() => remove(r)}>Remove</Button>
        </Card>
      ))}
    </>
  );
}

export default ReportTeaching;
