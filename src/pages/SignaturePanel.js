import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Box, Button, Card, FormControlLabel, Switch, Typography } from '@mui/material';
import { useAuth } from '../AuthContext';
import { API } from '../config';

// Shrinks a photo of a signature and keeps only the dark ink, on a clear background
function toInk(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 360 / img.width, 140 / img.height);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      const pic = g.getImageData(0, 0, c.width, c.height);
      const d = pic.data;
      const light = (i) => (d[i] + d[i + 1] + d[i + 2]) / 3;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += light(i);
      const cut = (sum / (d.length / 4)) * 0.75;
      for (let i = 0; i < d.length; i += 4) {
        const ink = light(i) < cut;
        d[i] = d[i + 1] = d[i + 2] = 0;
        d[i + 3] = ink ? 255 : 0;
      }
      g.putImageData(pic, 0, 0);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

function SignaturePanel({ schoolId }) {
  const { user } = useAuth();
  const [mine, setMine] = useState(null);
  const [isAdmin, setIsAdmin] = useState(user?.role === 'admin');
  const [draft, setDraft] = useState(null);
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const load = () => axios.get(`${base}/my-signature`, auth()).then(res => setMine(res.data)).catch(fail);

  useEffect(() => {
    load();
    axios.get(`${API}/api/schools/mine`, auth())
      .then(res => {
        if (res.data.some(s => String(s.id) === String(schoolId) && s.role === 'school_admin')) setIsAdmin(true);
      }).catch(fail);
    // eslint-disable-next-line
  }, [schoolId]);

  const run = async (request) => {
    try {
      const res = await request();
      setMsg({ type: 'success', text: res.data.message });
      setDraft(null);
      load();
    } catch (err) { fail(err); }
  };

  const choose = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) toInk(file).then(setDraft).catch(() => setMsg({ type: 'error', text: 'Could not read that image.' }));
  };

  if (!mine || (!mine.enabled && !isAdmin)) return null;
  const image = draft || mine.image;

  return (
    <Card sx={{ p: 2, borderRadius: 3, mb: 2 }}>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 1 }}>{msg.text}</Alert>}
      {isAdmin && (
        <FormControlLabel label="Use on-site signatures on report sheets"
          control={<Switch checked={mine.enabled}
            onChange={e => run(() => axios.put(`${base}/signature-setting`, { enabled: e.target.checked }, auth()))} />} />
      )}
      {mine.enabled && (
        <Box>
          <Typography sx={{ fontWeight: 700 }}>My signature</Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Sign in dark ink on white paper and upload a close, well-lit photo. It will appear on report sheets for scores and comments you enter.
          </Typography>
          {image && <img src={image} alt="My signature" style={{ display: 'block', maxHeight: 80, maxWidth: '100%', marginBottom: 8 }} />}
          <Button component="label" variant="outlined" size="small">
            Choose photo<input type="file" accept="image/*" hidden onChange={choose} />
          </Button>
          {draft && <Button variant="contained" size="small" sx={{ ml: 1 }} onClick={() => run(() => axios.put(`${base}/my-signature`, { image: draft }, auth()))}>Save signature</Button>}
          {!draft && mine.image && <Button color="error" size="small" sx={{ ml: 1 }} onClick={() => run(() => axios.delete(`${base}/my-signature`, auth()))}>Remove</Button>}
        </Box>
      )}
    </Card>
  );
}

export default SignaturePanel;
