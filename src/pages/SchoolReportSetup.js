import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Checkbox, Chip, FormControlLabel, Tab, Tabs, TextField, Typography } from '@mui/material';
import { API } from '../config';
import ReportGradeBands from './ReportGradeBands';
import ReportRatingScale from './ReportRatingScale';
import ReportList from './ReportList';
import ReportTermSettings from './ReportTermSettings';
import ReportStudents from './ReportStudents';
import ReportTeaching from './ReportTeaching';
import ReportAssignments from './ReportAssignments';

const GROUPS = ['humanities', 'science', 'business'];
const EMPTY = { id: null, name: '', departments: [] };

function SchoolReportSetup() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [school, setSchool] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const ok = (text) => setMsg({ type: 'success', text });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });

  const loadSubjects = () =>
    axios.get(`${base}/subjects`, auth()).then(res => setSubjects(res.data)).catch(fail);

  useEffect(() => {
    axios.get(`${base}/settings`, auth()).then(res => setSchool(res.data)).catch(fail);
    loadSubjects();
    // eslint-disable-next-line
  }, [schoolId]);

  const change = (key) => (e) => setSchool({ ...school, [key]: e.target.value });

  const saveSettings = async () => {
    const body = { motto: school.motto || '' };
    const hasCa = String(school.ca_max ?? '') !== '';
    const hasExam = String(school.exam_max ?? '') !== '';
    if (hasCa !== hasExam) return setMsg({ type: 'error', text: 'Enter both CA and exam totals.' });
    if (hasCa) { body.ca_max = Number(school.ca_max); body.exam_max = Number(school.exam_max); }
    try {
      const res = await axios.put(`${base}/settings`, body, auth());
      setSchool(res.data.settings);
      ok(res.data.message);
    } catch (err) { fail(err); }
  };

  const toggle = (g) => setForm({
    ...form,
    departments: form.departments.includes(g)
      ? form.departments.filter(x => x !== g)
      : [...form.departments, g]
  });

  const saveSubject = async () => {
    const body = { name: form.name, departments: form.departments };
    try {
      const res = form.id
        ? await axios.put(`${base}/subjects/${form.id}`, body, auth())
        : await axios.post(`${base}/subjects`, body, auth());
      ok(res.data.message);
      setForm(EMPTY);
      loadSubjects();
    } catch (err) { fail(err); }
  };

  const removeSubject = async (s) => {
    if (!window.confirm(`Delete ${s.name}?`)) return;
    try {
      const res = await axios.delete(`${base}/subjects/${s.id}`, auth());
      ok(res.data.message);
      if (form.id === s.id) setForm(EMPTY);
      loadSubjects();
    } catch (err) { fail(err); }
  };

  const heading = { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 };
  const card = { p: 3, borderRadius: 3, mb: 2 };

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto', p: 2, fontFamily: "'Inter', sans-serif" }}>
      <Button onClick={() => navigate('/schools')}>Back to schools</Button>

      <Typography variant="h5" sx={{ ...heading, my: 1 }}>Report sheet setup</Typography>
      {school && <Typography sx={{ mb: 1 }}>{school.name}</Typography>}
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}

      <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ mb: 2 }}>
        <Tab label="School details" />
        <Tab label="Subjects" />
        <Tab label="Grade bands" />
        <Tab label="Rating scale" />
        <Tab label="Traits" />
        <Tab label="Comment slots" />
        <Tab label="Term settings" />
        <Tab label="Students" />
        <Tab label="Teaching" />
        <Tab label="Assignments" />
      </Tabs>

      {tab === 2 && <ReportGradeBands schoolId={schoolId} />}
      {tab === 3 && <ReportRatingScale schoolId={schoolId} />}
      {tab === 4 && <ReportList key="traits" schoolId={schoolId} path="traits" label="Trait name" maxLen={60} />}
      {tab === 5 && <ReportList key="slots" schoolId={schoolId} path="comment-slots" label="Comment slot name" maxLen={80} />}
      {tab === 6 && <ReportTermSettings schoolId={schoolId} />}
      {tab === 7 && <ReportStudents schoolId={schoolId} />}
      {tab === 8 && <ReportTeaching schoolId={schoolId} />}
      {tab === 9 && <ReportAssignments schoolId={schoolId} />}

      {tab === 0 && school && (
        <Card sx={card}>
          <TextField fullWidth label="Motto" value={school.motto || ''} onChange={change('motto')}
            inputProps={{ maxLength: 150 }} sx={{ mb: 2 }} />
          <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
            <TextField fullWidth type="number" label="CA total" value={school.ca_max ?? ''} onChange={change('ca_max')} />
            <TextField fullWidth type="number" label="Exam total" value={school.exam_max ?? ''} onChange={change('exam_max')} />
          </Box>
          <Typography variant="body2" sx={{ mb: 2 }}>CA and exam must add up to 100.</Typography>
          <Button variant="contained" onClick={saveSettings}>Save details</Button>
        </Card>
      )}

      {tab === 1 && (
        <>
          <Card sx={card}>
            <Typography sx={{ ...heading, mb: 2 }}>{form.id ? 'Edit subject' : 'Add subject'}</Typography>
            <TextField fullWidth label="Subject name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} inputProps={{ maxLength: 60 }} />
            <Box sx={{ display: 'flex', flexWrap: 'wrap', my: 1 }}>
              {GROUPS.map(g => (
                <FormControlLabel key={g} label={g}
                  control={<Checkbox checked={form.departments.includes(g)} onChange={() => toggle(g)} />} />
              ))}
            </Box>
            <Button variant="contained" onClick={saveSubject}>{form.id ? 'Save subject' : 'Add subject'}</Button>
            {form.id && <Button onClick={() => setForm(EMPTY)} sx={{ ml: 1 }}>Cancel</Button>}
          </Card>

          {subjects.length === 0 && <Typography>No subjects yet.</Typography>}
          {subjects.map(s => (
            <Card key={s.id} sx={card}>
              <Typography sx={heading}>{s.name}</Typography>
              <Box sx={{ my: 1 }}>
                {s.departments.map(d => <Chip key={d} label={d} size="small" sx={{ mr: 1 }} />)}
              </Box>
              <Button size="small" onClick={() => setForm({ id: s.id, name: s.name, departments: s.departments })}>Edit</Button>
              <Button size="small" color="error" onClick={() => removeSubject(s)}>Delete</Button>
            </Card>
          ))}
        </>
      )}
    </Box>
  );
}

export default SchoolReportSetup;
