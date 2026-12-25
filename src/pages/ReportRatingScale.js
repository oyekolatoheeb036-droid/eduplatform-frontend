import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Box, Button, Card, TextField, Typography } from '@mui/material';
import { API } from '../config';

function ReportRatingScale({ schoolId }) {
  const [levels, setLevels] = useState(null);
  const [msg, setMsg] = useState(null);

  const url = `${API}/api/school-report/${schoolId}/rating-scale`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });

  useEffect(() => {
    axios.get(url, auth())
      .then(res => setLevels([5, 4, 3, 2, 1].map(value =>
        res.data.find(l => l.value === value) || { value, label: '', code: '' })))
      .catch(fail);
    // eslint-disable-next-line
  }, [schoolId]);

  const change = (value, key) => (e) =>
    setLevels(levels.map(l => (l.value === value ? { ...l, [key]: e.target.value } : l)));

  const save = async () => {
    try {
      const res = await axios.put(url, { levels }, auth());
      setLevels(res.data.levels);
      setMsg({ type: 'success', text: res.data.message });
    } catch (err) { fail(err); }
  };

  return (
    <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Describe each rating from 5 (highest) to 1.
      </Typography>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
      {levels && levels.map(l => (
        <Box key={l.value} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography sx={{ width: 24, fontWeight: 700 }}>{l.value}</Typography>
          <TextField size="small" label="Label" value={l.label} onChange={change(l.value, 'label')} inputProps={{ maxLength: 50 }} sx={{ flex: 1 }} />
          <TextField size="small" label="Code" value={l.code} onChange={change(l.value, 'code')} inputProps={{ maxLength: 10 }} sx={{ width: 100 }} />
        </Box>
      ))}
      {levels && <Button variant="contained" onClick={save}>Save rating scale</Button>}
    </Card>
  );
}

export default ReportRatingScale;
