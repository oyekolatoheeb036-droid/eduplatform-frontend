import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Button, Card, MenuItem, TextField, Typography } from '@mui/material';
import { API } from '../config';

const EMPTY = { term: 1, academic_session: '', days_opened: '', next_term_begins: '' };

function ReportTermSettings({ schoolId }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const url = `${API}/api/school-report/${schoolId}/term-settings`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const load = () => axios.get(url, auth()).then(res => setRows(res.data)).catch(fail);

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [schoolId]);

  const toForm = (r) => ({
    term: r.term,
    academic_session: r.academic_session,
    days_opened: r.days_opened ?? '',
    next_term_begins: r.next_term_begins || ''
  });

  // Picking a term and session that is already saved fills in its values
  const pick = (key) => (e) => {
    const next = { ...form, [key]: e.target.value };
    const found = rows.find(r => r.term === Number(next.term) && r.academic_session === next.academic_session.trim());
    setForm(found ? toForm(found) : next);
  };

  const save = async () => {
    try {
      const res = await axios.put(url, form, auth());
      setMsg({ type: 'success', text: res.data.message });
      load();
    } catch (err) { fail(err); }
  };

  return (
    <>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
      <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
        <TextField fullWidth label="Session (like 2026/2027)" value={form.academic_session} onChange={pick('academic_session')} sx={{ mb: 2 }} />
        <TextField fullWidth select label="Term" value={form.term} onChange={pick('term')} sx={{ mb: 2 }}>
          <MenuItem value={1}>First term</MenuItem>
          <MenuItem value={2}>Second term</MenuItem>
          <MenuItem value={3}>Third term</MenuItem>
        </TextField>
        <TextField fullWidth type="number" label="Days school opened" value={form.days_opened}
          onChange={e => setForm({ ...form, days_opened: e.target.value })} sx={{ mb: 2 }} />
        <TextField fullWidth type="date" label="Next term begins" value={form.next_term_begins} slotProps={{ inputLabel: { shrink: true } }}
          onChange={e => setForm({ ...form, next_term_begins: e.target.value })} sx={{ mb: 2 }} />
        <Button variant="contained" onClick={save}>Save term settings</Button>
      </Card>

      {rows.map(r => (
        <Card key={`${r.academic_session}-${r.term}`} sx={{ p: 2, borderRadius: 3, mb: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>{r.academic_session}, term {r.term}</Typography>
          <Typography variant="body2">Days opened: {r.days_opened ?? 'not set'}. Next term: {r.next_term_begins || 'not set'}.</Typography>
          <Button size="small" onClick={() => setForm(toForm(r))}>Edit</Button>
        </Card>
      ))}
    </>
  );
}

export default ReportTermSettings;
