import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Button, Card, MenuItem, TextField, Typography } from '@mui/material';
import { API } from '../config';

function ReportAssignments({ schoolId }) {
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [slots, setSlots] = useState([]);
  const [classTeachers, setClassTeachers] = useState([]);
  const [writers, setWriters] = useState([]);
  const [ct, setCt] = useState({ class_name: '', teacher_id: '' });
  const [cw, setCw] = useState({ slot_id: '', teacher_id: '' });
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const get = (url, set) => axios.get(url, auth()).then(res => set(res.data)).catch(fail);
  const load = () => {
    get(`${base}/class-teachers`, setClassTeachers);
    get(`${base}/comment-assignments`, setWriters);
  };

  useEffect(() => {
    get(`${API}/api/schools/${schoolId}/members`, d => setTeachers(d.filter(m => m.role === 'teacher')));
    get(`${base}/students`, d => setClasses([...new Set(d.map(s => s.class_name).filter(Boolean))]));
    get(`${base}/comment-slots`, setSlots);
    load();
    // eslint-disable-next-line
  }, [schoolId]);

  const run = async (request) => {
    try {
      const res = await request();
      setMsg({ type: 'success', text: res.data.message });
      load();
    } catch (err) { fail(err); }
  };

  const teacherSelect = (value, onChange) => (
    <TextField fullWidth select label="Teacher" value={value} onChange={onChange} sx={{ mb: 2 }}>
      {teachers.map(t => <MenuItem key={t.id} value={t.id}>{t.name} ({t.email})</MenuItem>)}
    </TextField>
  );

  const row = (key, title, sub, url) => (
    <Card key={key} sx={{ p: 2, borderRadius: 3, mb: 1 }}>
      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
      <Typography variant="body2">{sub}</Typography>
      <Button size="small" color="error"
        onClick={() => window.confirm(`Remove ${sub} from ${title}?`) && run(() => axios.delete(url, auth()))}>
        Remove
      </Button>
    </Card>
  );

  return (
    <>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}

      <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
        <Typography sx={{ fontWeight: 700, mb: 2 }}>Class teacher</Typography>
        <TextField fullWidth select label="Class" value={ct.class_name} onChange={e => setCt({ ...ct, class_name: e.target.value })} sx={{ mb: 2 }}>
          {classes.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        {teacherSelect(ct.teacher_id, e => setCt({ ...ct, teacher_id: e.target.value }))}
        <Button variant="contained" onClick={() => run(() => axios.put(`${base}/class-teachers`, ct, auth()))}>Save class teacher</Button>
      </Card>
      {classTeachers.map(r => row('c' + r.id, r.class_name, r.teacher_name, `${base}/class-teachers/${r.id}`))}

      <Card sx={{ p: 3, borderRadius: 3, my: 2 }}>
        <Typography sx={{ fontWeight: 700, mb: 2 }}>Who writes each comment</Typography>
        <TextField fullWidth select label="Comment slot" value={cw.slot_id} onChange={e => setCw({ ...cw, slot_id: e.target.value })} sx={{ mb: 2 }}>
          {slots.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
        </TextField>
        {teacherSelect(cw.teacher_id, e => setCw({ ...cw, teacher_id: e.target.value }))}
        <Button variant="contained" onClick={() => run(() => axios.post(`${base}/comment-assignments`, cw, auth()))}>Assign writer</Button>
      </Card>
      {writers.map(r => row('w' + r.id, r.slot_label, r.teacher_name, `${base}/comment-assignments/${r.id}`))}
    </>
  );
}

export default ReportAssignments;
