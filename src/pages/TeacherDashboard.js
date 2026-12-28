import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Badge, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import PeopleIcon from '@mui/icons-material/People';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';
import ForumIcon from '@mui/icons-material/Forum';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const API = process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com';
const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
const empty = { title: '', description: '' };

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap');
.nf { background:#f7f8fc; min-height:100vh; color:#171a33; font-family:'Figtree',sans-serif; }
.nf-wrap { max-width:1120px; margin:0 auto; padding:32px 20px 56px; }
.nf h1, .nf h2, .nf h3, .nf .nf-num { font-family:'Bricolage Grotesque',sans-serif; margin:0; }
.nf h1 { font-size:clamp(30px,4vw,44px); line-height:1.1; }
.nf h2 { font-size:25px; }
.nf h3 { font-size:19px; }
.nf p { margin:0; line-height:1.55; color:#575c78; }
.nf-top { display:grid; grid-template-columns:1.1fr 1fr; gap:24px; align-items:center; }
.nf-next { background:#202973; border-radius:24px; padding:28px; }
.nf-next h2, .nf-next p { color:#fff; }
.nf-next p { margin:8px 0 20px; }
.nf-badge { display:inline-flex; align-items:center; gap:8px; background:#fdf3e2; color:#202973; font-weight:700; border-radius:999px; padding:7px 16px; margin-bottom:16px; }
.nf h2 { display:flex; align-items:center; gap:10px; }
.nf-stat { display:flex; align-items:center; gap:10px; }
.nf-stat svg { font-size:30px; color:#ed772f; }
.nf-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; font:700 15px 'Figtree',sans-serif; border:2px solid #202973; background:#202973; color:#fff; border-radius:12px; padding:11px 20px; cursor:pointer; }
.nf-btn.orange { background:#ed772f; border-color:#ed772f; color:#171a33; }
.nf-btn.ghost { background:transparent; color:#202973; }
.nf-btn:focus-visible { outline:3px solid #ed772f; outline-offset:3px; }
.nf-stats { display:flex; flex-wrap:wrap; gap:12px 44px; margin:28px 0 40px; padding:18px 0; border-top:1px solid #dfe2ef; border-bottom:1px solid #dfe2ef; }
.nf-num { font-size:28px; font-weight:800; color:#202973; }
.nf-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin:40px 0 18px; }
.nf-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr)); gap:22px; }
.nf-card { background:#fff; border:1px solid #e6e8f2; border-radius:20px; overflow:hidden; display:flex; flex-direction:column; }
.nf-art { height:112px; background:#fdf3e2; display:flex; align-items:center; justify-content:center; font:800 40px 'Bricolage Grotesque',sans-serif; color:#202973; }
.nf-body { padding:20px; display:flex; flex-direction:column; gap:14px; flex:1; }
.nf-clamp { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.nf-progress { display:flex; align-items:center; gap:12px; margin-top:auto; font-weight:600; }
.nf-ring { width:52px; height:52px; border-radius:50%; display:flex; align-items:center; justify-content:center; }
.nf-ring span { width:40px; height:40px; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; }
.nf-row { display:flex; justify-content:space-between; gap:12px; }
/* 3D depth and motion */
.nf-btn { box-shadow:0 5px 0 #11173f, 0 10px 18px rgba(32,41,115,.25); transition:transform .12s, box-shadow .12s; }
.nf-btn.orange { box-shadow:0 5px 0 #a94d12, 0 12px 22px rgba(0,0,0,.3); animation:nf-bounce 2.4s ease-in-out infinite; }
.nf-btn.ghost { background:#fff; box-shadow:0 5px 0 #202973, 0 10px 18px rgba(32,41,115,.15); }
.nf-btn:hover { animation:nf-bounce .6s ease; }
.nf-btn:active { animation:none; transform:translateY(5px); box-shadow:0 0 0 transparent; }
.nf-next { box-shadow:0 8px 0 #121848, 0 22px 36px rgba(32,41,115,.28); }
.nf-card { box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); transition:transform .2s, box-shadow .2s; }
.nf-card:hover { transform:translateY(-6px); box-shadow:0 10px 0 #d2d6ea, 0 24px 36px rgba(32,41,115,.16); }
@keyframes nf-bounce { 0%,60%,100% { transform:translateY(0); } 70% { transform:translateY(-8px); } 80% { transform:translateY(0); } 90% { transform:translateY(-4px); } }
@media (prefers-reduced-motion:reduce) { .nf *, .nf-btn:hover { animation:none !important; transition:none !important; } }
@media (max-width:760px) { .nf-top { grid-template-columns:1fr; } }
.nf-btn.red { background:#c62828; border-color:#c62828; box-shadow:0 5px 0 #7f1414; }
.nf-actions { display:flex; flex-wrap:wrap; gap:16px; margin-top:24px; }
.nf-pair { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
`;

function TeacherDashboard() {
  const [courses, setCourses] = useState([]);
  const [mode, setMode] = useState(null); // 'create', 'edit' or 'delete'
  const [form, setForm] = useState(empty);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [openCount, setOpenCount] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();
  const instructor_id = user?.id || 1;
  const teacherName = user?.name || 'Teacher';

  const fetchCourses = () => {
    axios.get(`${API}/api/courses`)
      .then(res => setCourses(res.data))
      .catch(err => console.log(err));
  };

  const fetchOpenCount = () => {
    axios.get(`${API}/api/teacher-questions/open-count`, auth())
      .then(res => setOpenCount(res.data.count || 0))
      .catch(err => console.log('Could not load open question count:', err));
  };

  useEffect(() => {
    fetchCourses();
    fetchOpenCount();
    const interval = setInterval(fetchOpenCount, 45000);
    return () => clearInterval(interval);
  }, []);

  const openDialog = (type, course) => {
    setSelected(course || null);
    setForm(course ? { title: course.title, description: course.description || '' } : empty);
    setMode(type);
  };

  const save = async () => {
    const done = { create: 'created', edit: 'updated', delete: 'deleted' }[mode];
    try {
      if (mode === 'create') await axios.post(`${API}/api/courses`, { ...form, instructor_id }, auth());
      if (mode === 'edit') await axios.put(`${API}/api/courses/${selected.id}`, form, auth());
      if (mode === 'delete') await axios.delete(`${API}/api/courses/${selected.id}`, auth());
      setMessageType('success');
      setMessage(`Course ${done} successfully!`);
      setMode(null);
      fetchCourses();
    } catch (err) {
      setMessageType('error');
      setMessage(`Error: the course was not ${done}.`);
      setMode(null);
    }
  };

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap">
        <div className="nf-badge"><SchoolIcon fontSize="small" />Teacher Dashboard</div>
        <h1>Welcome, {teacherName}!</h1>
        <p style={{ marginTop: 12 }}>Create lessons, organise your courses and support your students.</p>
        <div className="nf-actions">
          <button className="nf-btn orange" onClick={() => openDialog('create')}><AddIcon fontSize="small" />Create course</button>
          <button className="nf-btn" onClick={() => navigate('/teacher/pending')}><AssignmentLateIcon fontSize="small" />Pending submissions</button>
          <Badge badgeContent={openCount} color="error" overlap="rectangular">
            <button className="nf-btn ghost" onClick={() => navigate('/teacher/inbox')}><ForumIcon fontSize="small" />Student questions</button>
          </Badge>
        </div>

        <div className="nf-stats">
          <div className="nf-stat"><MenuBookIcon /><span className="nf-num">{courses.length}</span>total courses</div>
          <div className="nf-stat"><PeopleIcon /><span className="nf-num">0</span>total students</div>
        </div>

        {message && <Alert severity={messageType} onClose={() => setMessage('')}>{message}</Alert>}

        <div className="nf-head"><h2><MenuBookIcon />My courses</h2></div>
        {courses.length === 0 && <p>No courses yet. Create your first course and start adding lessons.</p>}
        <div className="nf-grid">
          {courses.map(course => (
            <div className="nf-card" key={course.id}>
              <div className="nf-art"><MenuBookIcon style={{ fontSize: 56 }} /></div>
              <div className="nf-body">
                <h3>{course.title}</h3>
                <p className="nf-clamp" style={{ marginBottom: 'auto' }}>{course.description || 'Create lessons and quizzes for this course.'}</p>
                <button className="nf-btn" onClick={() => navigate(`/teacher/course/${course.id}/lessons`)}><AddIcon fontSize="small" />Build lessons</button>
                <div className="nf-pair">
                  <button className="nf-btn ghost" onClick={() => openDialog('edit', course)}><EditIcon fontSize="small" />Edit</button>
                  <button className="nf-btn red" onClick={() => openDialog('delete', course)}><DeleteIcon fontSize="small" />Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={mode !== null} onClose={() => setMode(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{mode === 'create' ? 'Create new course' : mode === 'edit' ? 'Edit course' : 'Delete course'}</DialogTitle>
        <DialogContent>
          {mode === 'delete' ? (
            <p>Delete "{selected?.title}"? This permanently removes the course with all its lessons, sections and quizzes.</p>
          ) : (
            <>
              <TextField fullWidth margin="normal" label="Course title" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} />
              <TextField fullWidth margin="normal" label="Course description" multiline rows={4} value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
            </>
          )}
        </DialogContent>
        <DialogActions style={{ padding: '12px 24px 24px', gap: 8 }}>
          <button className="nf-btn ghost" onClick={() => setMode(null)}>Cancel</button>
          <button className={mode === 'delete' ? 'nf-btn red' : 'nf-btn'} onClick={save}>
            {mode === 'create' ? 'Create course' : mode === 'edit' ? 'Save changes' : 'Delete course'}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default TeacherDashboard;