import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Box, Button, Card, TextField, Typography } from '@mui/material';
import { API } from '../config';

function ReportList({ schoolId, path, label, maxLen }) {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);

  const url = `${API}/api/school-report/${schoolId}/${path}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const load = () => axios.get(`${url}?all=1`, auth()).then(res => setItems(res.data)).catch(fail);

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [schoolId]);

  const run = async (request) => {
    try {
      const res = await request();
      setMsg({ type: 'success', text: res.data.message });
      await load();
      return true;
    } catch (err) { fail(err); return false; }
  };

  const reset = () => { setName(''); setEditId(null); };

  const save = async () => {
    const done = await run(() => editId
      ? axios.put(`${url}/${editId}`, { name }, auth())
      : axios.post(url, { name }, auth()));
    if (done) reset();
  };

  const moveUp = async (i) => {
    const a = items[i];
    const b = items[i - 1];
    try {
      await axios.put(`${url}/${a.id}`, { position: b.position }, auth());
      await axios.put(`${url}/${b.id}`, { position: a.position }, auth());
    } catch (err) { fail(err); }
    load();
  };

  return (
    <>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
      <Card sx={{ p: 3, borderRadius: 3, mb: 2 }}>
        <TextField fullWidth label={label} value={name} onChange={e => setName(e.target.value)}
          inputProps={{ maxLength: maxLen }} sx={{ mb: 2 }} />
        <Button variant="contained" onClick={save}>{editId ? 'Save' : path === 'traits' ? 'Add behaviour rating' : 'Add comment section'}</Button>
        {editId && <Button onClick={reset} sx={{ ml: 1 }}>Cancel</Button>}
      </Card>

      {items.length === 0 && <Typography>Nothing added yet.</Typography>}
      {items.map((item, i) => (
        <Card key={item.id} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: 2, py: 0.5, borderRadius: 2, mb: 0.5, opacity: item.active ? 1 : 0.55 }}>
          <Typography sx={{ fontWeight: 700, flex: 1, minWidth: 150 }}>{item.name}{item.active ? '' : ' (hidden)'}</Typography>
          <Box>
            <Button size="small" disabled={i === 0} onClick={() => moveUp(i)}>Move up</Button>
            <Button size="small" onClick={() => { setEditId(item.id); setName(item.name); }}>Rename</Button>
            <Button size="small" onClick={() => run(() => axios.put(`${url}/${item.id}`, { active: !item.active }, auth()))}>
              {item.active ? 'Hide' : 'Show'}
            </Button>
          </Box>
        </Card>
      ))}
    </>
  );
}

export default ReportList;
