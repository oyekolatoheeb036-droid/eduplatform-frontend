import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, MenuItem, TextField, Typography } from '@mui/material';
import { API } from '../config';
import SignaturePanel from './SignaturePanel';
import ReportSheet from './ReportSheet';

function SchoolRecords() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [scale, setScale] = useState([]);
  const [className, setClassName] = useState('');
  const [pick, setPick] = useState({ student_id: '', term: 1, academic_session: '2026/2027' });
  const [rec, setRec] = useState(null);
  const [days, setDays] = useState(null);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });

  useEffect(() => {
    axios.get(`${base}/students`, auth()).then(res => setStudents(res.data)).catch(fail);
    axios.get(`${base}/rating-scale`, auth()).then(res => setScale(res.data)).catch(fail);
    // eslint-disable-next-line
  }, [schoolId]);

  const clear = () => { setRec(null); setDays(null); setRatings({}); setComments({}); };
  const change = (key) => (e) => { setPick({ ...pick, [key]: e.target.value }); clear(); };

  const load = async () => {
    try {
      const res = await axios.get(`${base}/student-records`, { ...auth(), params: pick });
      clear();
      setRec(res.data);
      return true;
    } catch (err) { clear(); fail(err); return false; }
  };

  const save = async () => {
    const who = { student_id: rec.student_id, term: rec.term, academic_session: rec.academic_session };
    const put = (part, body) => axios.put(`${base}/student-records/${part}`, { ...who, ...body }, auth());
    try {
      if (days !== null) await put('attendance', { days_present: days });
      const list = Object.entries(ratings).map(([id, rating]) => ({ trait_id: Number(id), rating }));
      if (list.length) await put('ratings', { ratings: list });
      for (const [id, comment] of Object.entries(comments)) {
        await put('comments', { slot_id: Number(id), comment });
      }
    } catch (err) { return fail(err); }
    if (await load()) setMsg({ type: 'success', text: 'Record saved!' });
  };

  const classes = [...new Set(students.map(s => s.class_name).filter(Boolean))];
  const heading = { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 };
  const card = { p: 3, borderRadius: 3, mb: 2 };
  const changed = days !== null || Object.keys(ratings).length > 0 || Object.keys(comments).length > 0;
  const att = rec?.attendance;

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto', p: 2, fontFamily: "'Inter', sans-serif" }}>
      <Button onClick={() => navigate('/schools')}>Back to schools</Button>
      <Typography variant="h5" sx={{ ...heading, my: 1 }}>Student records</Typography>
      <SignaturePanel schoolId={schoolId} />
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}

      <Card sx={card}>
        <TextField fullWidth select label="Class" value={className}
          onChange={e => { setClassName(e.target.value); setPick({ ...pick, student_id: '' }); clear(); }} sx={{ mb: 2 }}>
          {classes.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField fullWidth select label="Student" value={pick.student_id} onChange={change('student_id')} sx={{ mb: 2 }}>
          {students.filter(s => s.class_name === className).map(s => <MenuItem key={s.user_id} value={s.user_id}>{s.name}</MenuItem>)}
        </TextField>
        <TextField fullWidth select label="Term" value={pick.term} onChange={change('term')} sx={{ mb: 2 }}>
          <MenuItem value={1}>First term</MenuItem>
          <MenuItem value={2}>Second term</MenuItem>
          <MenuItem value={3}>Third term</MenuItem>
        </TextField>
        <TextField fullWidth label="Session" value={pick.academic_session} onChange={change('academic_session')} sx={{ mb: 2 }} />
        <Button variant="contained" onClick={() => { setMsg(null); load(); }}>Show record</Button>
      </Card>

      {rec && <ReportSheet key={`${rec.student_id}-${rec.term}-${rec.academic_session}`} schoolId={schoolId} rec={rec} scale={scale}
        student={students.find(s => s.user_id === rec.student_id)} />}

      {rec && (
        <>
          {rec.locked && <Alert severity="warning" sx={{ mb: 2 }}>This term is locked.</Alert>}
          <Card sx={card}>
            <Typography sx={{ ...heading, mb: 2 }}>Attendance</Typography>
            <TextField type="number" label="Days present" disabled={!att.can_edit}
              value={days ?? att.days_present ?? ''} onChange={e => setDays(e.target.value)}
              helperText={'Days school opened: ' + (att.days_opened ?? 'not set')} />
          </Card>

          <Card sx={card}>
            <Typography sx={{ ...heading, mb: 2 }}>Ratings</Typography>
            {rec.ratings.length === 0 && <Typography>No traits set up.</Typography>}
            {rec.ratings.map(t => (
              <TextField key={t.trait_id} fullWidth select size="small" label={t.name} disabled={!t.can_edit}
                value={ratings[t.trait_id] ?? t.rating ?? ''}
                onChange={e => setRatings({ ...ratings, [t.trait_id]: e.target.value })} sx={{ mb: 2 }}>
                <MenuItem value="">Not rated</MenuItem>
                {[5, 4, 3, 2, 1].map(v => (
                  <MenuItem key={v} value={v}>{v} {scale.find(l => l.value === v)?.label || ''}</MenuItem>
                ))}
              </TextField>
            ))}
          </Card>

          <Card sx={card}>
            <Typography sx={{ ...heading, mb: 2 }}>Comments</Typography>
            {rec.comments.length === 0 && <Typography>No comment slots set up.</Typography>}
            {rec.comments.map(c => (
              <TextField key={c.slot_id} fullWidth multiline minRows={2} label={c.label} disabled={!c.can_edit}
                value={comments[c.slot_id] ?? c.comment ?? ''} inputProps={{ maxLength: 1000 }}
                onChange={e => setComments({ ...comments, [c.slot_id]: e.target.value })} sx={{ mb: 2 }} />
            ))}
          </Card>

          <Button variant="contained" onClick={save} disabled={!changed}>Save record</Button>
        </>
      )}
    </Box>
  );
}

export default SchoolRecords;
