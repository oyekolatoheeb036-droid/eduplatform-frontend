import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Button, Card, MenuItem, TextField, Typography } from '@mui/material';
import { API } from '../config';

function ReportStudents({ schoolId }) {
  const [students, setStudents] = useState(null);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState(null);

  const url = `${API}/api/school-report/${schoolId}/students`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const load = () => axios.get(url, auth()).then(res => setStudents(res.data)).catch(fail);

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [schoolId]);

  const edit = (s) => {
    setMsg(null);
    setForm({
      user_id: s.user_id,
      class_name: s.class_name || '',
      department: s.department || '',
      admission_no: s.admission_no || '',
      date_of_birth: s.date_of_birth || ''
    });
  };

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async () => {
    const { user_id, ...body } = form;
    try {
      const res = await axios.put(`${url}/${user_id}`, body, auth());
      setMsg({ type: 'success', text: res.data.message });
      setForm(null);
      load();
    } catch (err) { fail(err); }
  };

  return (
    <>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
      {students && students.length === 0 && <Typography>No students have joined this school yet.</Typography>}
      {(students || []).map(s => (
        <Card key={s.user_id} sx={{ p: 2, borderRadius: 3, mb: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>{s.name}</Typography>
          {form?.user_id === s.user_id ? (
            <>
              <TextField fullWidth size="small" label="Class (like SS2 A)" value={form.class_name} onChange={change('class_name')} inputProps={{ maxLength: 50 }} sx={{ my: 1 }} />
              <TextField fullWidth size="small" select label="Group" value={form.department} onChange={change('department')} sx={{ mb: 1 }}>
                <MenuItem value="">None</MenuItem>
                <MenuItem value="humanities">Humanities</MenuItem>
                <MenuItem value="science">Science</MenuItem>
                <MenuItem value="business">Business</MenuItem>
              </TextField>
              <TextField fullWidth size="small" label="Admission number" value={form.admission_no} onChange={change('admission_no')} inputProps={{ maxLength: 30 }} sx={{ mb: 1 }} />
              <TextField fullWidth size="small" type="date" label="Date of birth" value={form.date_of_birth} onChange={change('date_of_birth')} slotProps={{ inputLabel: { shrink: true } }} sx={{ mb: 1 }} />
              <Button variant="contained" size="small" onClick={save}>Save</Button>
              <Button size="small" onClick={() => setForm(null)} sx={{ ml: 1 }}>Cancel</Button>
            </>
          ) : (
            <>
              <Typography variant="body2">
                Class: {s.class_name || 'not set'}. Group: {s.department || 'not set'}. Admission no: {s.admission_no || 'not set'}.
              </Typography>
              <Button size="small" onClick={() => edit(s)}>Edit</Button>
            </>
          )}
        </Card>
      ))}
    </>
  );
}

export default ReportStudents;
