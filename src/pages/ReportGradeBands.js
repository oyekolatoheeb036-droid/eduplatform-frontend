import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Box, Button, Card, TextField, Typography } from '@mui/material';
import { API } from '../config';

const BLANK = { min_score: '', grade: '', remark: '' };

function ReportGradeBands({ schoolId }) {
  const [bands, setBands] = useState(null);
  const [msg, setMsg] = useState(null);

  const url = `${API}/api/school-report/${schoolId}/grade-bands`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });

  useEffect(() => {
    axios.get(url, auth())
      .then(res => setBands(res.data.length ? res.data : [{ ...BLANK, min_score: 0 }]))
      .catch(fail);
    // eslint-disable-next-line
  }, [schoolId]);

  const change = (i, key) => (e) =>
    setBands(bands.map((b, n) => (n === i ? { ...b, [key]: e.target.value } : b)));

  const save = async () => {
    try {
      const res = await axios.put(url, { bands }, auth());
      setBands(res.data.bands);
      setMsg({ type: 'success', text: res.data.message });
    } catch (err) { fail(err); }
  };

  return (
    <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Enter the lowest score for each grade. One band must start at 0.
      </Typography>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
      {bands && bands.map((b, i) => (
        <Box key={i} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          <TextField size="small" type="number" label="Lowest score" value={b.min_score} onChange={change(i, 'min_score')} sx={{ width: 130 }} />
          <TextField size="small" label="Grade" value={b.grade} onChange={change(i, 'grade')} inputProps={{ maxLength: 10 }} sx={{ width: 90 }} />
          <TextField size="small" label="Remark" value={b.remark} onChange={change(i, 'remark')} inputProps={{ maxLength: 50 }} sx={{ flex: 1, minWidth: 140 }} />
          <Button color="error" disabled={bands.length === 1} onClick={() => setBands(bands.filter((x, n) => n !== i))}>Remove</Button>
        </Box>
      ))}
      {bands && (
        <>
          <Button disabled={bands.length >= 15} onClick={() => setBands([...bands, { ...BLANK }])}>Add band</Button>
          <Button variant="contained" onClick={save} sx={{ ml: 1 }}>Save grade bands</Button>
        </>
      )}
    </Card>
  );
}

export default ReportGradeBands;
