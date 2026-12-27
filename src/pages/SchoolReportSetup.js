import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Checkbox, Chip, FormControlLabel, LinearProgress, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { API } from '../config';
import ReportGradeBands from './ReportGradeBands';
import ReportRatingScale from './ReportRatingScale';
import ReportList from './ReportList';
import ReportTermSettings from './ReportTermSettings';
import ReportStudents from './ReportStudents';
import ReportTeaching from './ReportTeaching';
import ReportAssignments from './ReportAssignments';

const NAVY = '#1a237e';
const ORANGE = '#ff6f00';
const GROUPS = ['humanities', 'science', 'business'];
const EMPTY = { id: null, name: '', departments: [] };
const heading = { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, color: NAVY };
const card = { p: 3, borderRadius: 3, mb: 2, border: '1px solid #E4E7F2', boxShadow: '0 6px 16px rgba(26,35,126,0.08)' };
const STEPS = ['Your school', 'Grading and report', 'People'];
const SECTIONS = [
  { id: 'profile', step: 0, label: 'School profile', help: 'Your school’s motto, and how each subject’s 100 marks are split between class work (CA) and the exam.' },
  { id: 'subjects', step: 0, label: 'Subjects', help: 'Add every subject you teach, and tick the student groups that take it.' },
  { id: 'terms', step: 0, label: 'Term dates', help: 'For each term: how many days school opened, and when the next term starts.' },
  { id: 'grades', step: 1, label: 'Grades', help: 'Choose the lowest score for each grade, for example 70 and above is A.' },
  { id: 'scale', step: 1, label: 'Rating words', help: 'What each behaviour rating from 5 down to 1 means.' },
  { id: 'traits', step: 1, label: 'Behaviour ratings', help: 'The qualities you rate each student on, such as Punctuality or Neatness.' },
  { id: 'slots', step: 1, label: 'Comment sections', help: 'Who comments on the report sheet, such as Head Teacher or Class Teacher.' },
  { id: 'students', step: 2, label: 'Student details', help: 'Give each student a class, group and admission number.' },
  { id: 'teaching', step: 2, label: 'Who teaches what', help: 'Choose the teacher for each subject in each class.' },
  { id: 'duties', step: 2, label: 'Responsibilities', help: 'Choose each class teacher, and who writes each comment.' }
];

function SchoolReportSetup() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:800px)');
  const [current, setCurrent] = useState('profile');
  const [done, setDone] = useState({});
  const [noClass, setNoClass] = useState(0);
  const [school, setSchool] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const base = `${API}/api/school-report/${schoolId}`;
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const ok = (text) => setMsg({ type: 'success', text });
  const fail = (err) => setMsg({ type: 'error', text: err.response?.data?.error || 'Something went wrong.' });
  const loadSubjects = () => axios.get(`${base}/subjects`, auth()).then(res => setSubjects(res.data)).catch(fail);

  // Works out which sections already have something saved
  const checkProgress = () => {
    const checks = {
      profile: ['settings', d => !!d.motto], subjects: ['subjects'], terms: ['term-settings'],
      grades: ['grade-bands'], scale: ['rating-scale'], traits: ['traits'], slots: ['comment-slots'],
      students: ['students', d => d.length > 0 && d.every(s => s.class_name)],
      teaching: ['teaching'], duties: ['class-teachers']
    };
    Object.entries(checks).forEach(([id, [path, test = d => d.length > 0]]) => {
      axios.get(`${base}/${path}`, auth())
        .then(res => {
          const finished = test(res.data);
          if (id === 'students') setNoClass(res.data.filter(x => !x.class_name).length);
          setDone(prev => ({ ...prev, [id]: finished }));
        })
        .catch(() => {});
    });
  };

  useEffect(() => {
    axios.get(`${base}/settings`, auth()).then(res => setSchool(res.data)).catch(fail);
    loadSubjects();
    // eslint-disable-next-line
  }, [schoolId]);

  useEffect(() => {
    checkProgress();
    // eslint-disable-next-line
  }, [schoolId, current]);

  // Update the ticks and notes as soon as anything is saved
  useEffect(() => {
    const watch = axios.interceptors.response.use(res => {
      if (res.config.method !== 'get') checkProgress();
      return res;
    });
    return () => axios.interceptors.response.eject(watch);
    // eslint-disable-next-line
  }, [schoolId]);

  const hints = {
    profile: 'Add your school motto to finish this section.',
    subjects: 'Add at least one subject.',
    terms: 'Save the dates for at least one term.',
    grades: 'Save your list of grades.',
    scale: 'Save your five rating words.',
    traits: 'Add at least one quality to rate.',
    slots: 'Add at least one comment section.',
    students: noClass ? noClass + (noClass === 1 ? ' student still needs a class.' : ' students still need a class.') : 'No students have joined this school yet.',
    teaching: 'Assign at least one subject teacher.',
    duties: 'Choose at least one class teacher.'
  };

  const go = (id) => { setMsg(null); setCurrent(id); window.scrollTo(0, 0); };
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
      checkProgress();
    } catch (err) { fail(err); }
  };

  const toggle = (g) => setForm({
    ...form,
    departments: form.departments.includes(g) ? form.departments.filter(x => x !== g) : [...form.departments, g]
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
      checkProgress();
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

  const total = Number(school?.ca_max || 0) + Number(school?.exam_max || 0);
  const profile = school && (
    <Card sx={card}>
      <TextField fullWidth label="School motto" value={school.motto || ''} onChange={change('motto')} inputProps={{ maxLength: 150 }} sx={{ mb: 3 }} />
      <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
        <TextField fullWidth type="number" label="Class work (CA) marks" value={school.ca_max ?? ''} onChange={change('ca_max')} />
        <TextField fullWidth type="number" label="Exam marks" value={school.exam_max ?? ''} onChange={change('exam_max')} />
      </Box>
      <Typography sx={{ mb: 2, fontWeight: 600, color: total === 100 ? '#2e7d32' : '#c62828' }}>
        Total: {total} {total === 100 ? '✓' : '(must be 100)'}
      </Typography>
      <Button variant="contained" onClick={saveSettings}>Save</Button>
    </Card>
  );

  const subjectList = (
    <>
      <Card sx={card}>
        <Typography sx={{ ...heading, mb: 2 }}>{form.id ? 'Edit subject' : 'Add a subject'}</Typography>
        <TextField fullWidth label="Subject name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} inputProps={{ maxLength: 60 }} />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', my: 1 }}>
          {GROUPS.map(g => (
            <FormControlLabel key={g} label={g[0].toUpperCase() + g.slice(1)}
              control={<Checkbox checked={form.departments.includes(g)} onChange={() => toggle(g)} />} />
          ))}
        </Box>
        <Button variant="contained" onClick={saveSubject}>{form.id ? 'Save changes' : 'Add subject'}</Button>
        {form.id && <Button onClick={() => setForm(EMPTY)} sx={{ ml: 1 }}>Cancel</Button>}
      </Card>
      {subjects.length === 0 && <Typography>No subjects yet. Add your first one above.</Typography>}
      {subjects.map(s => (
        <Card key={s.id} sx={{ ...card, p: 2, mb: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ ...heading, flex: 1, minWidth: 140 }}>{s.name}</Typography>
          {s.departments.map(d => <Chip key={d} label={d} size="small" />)}
          <Button size="small" onClick={() => setForm({ id: s.id, name: s.name, departments: s.departments })}>Edit</Button>
          <Button size="small" color="error" onClick={() => removeSubject(s)}>Delete</Button>
        </Card>
      ))}
    </>
  );

  const views = {
    profile, subjects: subjectList,
    terms: <ReportTermSettings schoolId={schoolId} />,
    grades: <ReportGradeBands schoolId={schoolId} />,
    scale: <ReportRatingScale schoolId={schoolId} />,
    traits: <ReportList key="traits" schoolId={schoolId} path="traits" label="Quality to rate" maxLen={60} />,
    slots: <ReportList key="slots" schoolId={schoolId} path="comment-slots" label="Who comments" maxLen={80} />,
    students: <ReportStudents schoolId={schoolId} />,
    teaching: <ReportTeaching schoolId={schoolId} />,
    duties: <ReportAssignments schoolId={schoolId} />
  };

  const index = SECTIONS.findIndex(s => s.id === current);
  const section = SECTIONS[index];
  const next = SECTIONS[index + 1];
  const count = SECTIONS.filter(s => done[s.id]).length;

  return (
    <ThemeProvider theme={(outer) => createTheme({
      ...outer,
      palette: { ...outer.palette, primary: { main: NAVY } },
      components: { ...outer.components, MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 700, borderRadius: 10 } } } }
    })}>
      <Box sx={{ maxWidth: 1050, mx: 'auto', p: 2, fontFamily: "'Inter', sans-serif" }}>
        <Button onClick={() => navigate('/schools')}>← Back to schools</Button>
        <Box sx={{ background: `linear-gradient(120deg, ${NAVY}, #283593)`, color: '#fff', borderRadius: 4, p: 3, my: 2 }}>
          <Typography variant="h5" sx={{ ...heading, color: '#fff' }}>Report sheet setup</Typography>
          <Typography sx={{ mb: 2 }}>{school?.name}</Typography>
          <LinearProgress variant="determinate" value={count * 10}
            sx={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.25)', '& .MuiLinearProgress-bar': { backgroundColor: ORANGE } }} />
          <Typography variant="body2" sx={{ mt: 1 }}>{count} of {SECTIONS.length} sections filled in</Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 3, alignItems: 'flex-start' }}>
          {isMobile ? (
            <TextField select fullWidth label="Section" value={current} onChange={e => go(e.target.value)}>
              {SECTIONS.map(s => <MenuItem key={s.id} value={s.id}>{done[s.id] ? '✓ ' : ''}{STEPS[s.step]}: {s.label}</MenuItem>)}
            </TextField>
          ) : (
            <Card sx={{ ...card, p: 1.5, width: 260, flexShrink: 0 }}>
              {STEPS.map((title, n) => (
                <Box key={title} sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: ORANGE, textTransform: 'uppercase', px: 1 }}>Step {n + 1}: {title}</Typography>
                  {SECTIONS.filter(s => s.step === n).map(s => (
                    <Button key={s.id} fullWidth onClick={() => go(s.id)} variant={s.id === current ? 'contained' : 'text'}
                      sx={{ justifyContent: 'space-between' }}>
                      <span>{s.label}</span><span>{done[s.id] ? '✓' : ''}</span>
                    </Button>
                  ))}
                </Box>
              ))}
            </Card>
          )}

          <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
            <Typography variant="h6" sx={heading}>{section.label}</Typography>
            <Typography sx={{ color: '#555', mb: 2 }}>{section.help}</Typography>
            {done[current] === false && <Alert severity="info" sx={{ mb: 2 }}>{hints[current]}</Alert>}
            {msg && <Alert severity={msg.type} onClose={() => setMsg(null)} sx={{ mb: 2 }}>{msg.text}</Alert>}
            {views[current]}
            {next && (
              <Box sx={{ textAlign: 'right', mt: 2 }}>
                <Button variant="outlined" onClick={() => go(next.id)}>Next: {next.label} →</Button>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default SchoolReportSetup;
