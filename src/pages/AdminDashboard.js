import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SchoolIcon from '@mui/icons-material/School';
import PlayLessonIcon from '@mui/icons-material/PlayLesson';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import QuizIcon from '@mui/icons-material/Quiz';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useAuth } from '../AuthContext';

const API = process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com';
const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });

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
.nf-btn.on, .nf-btn.red.on { background:#ed772f; border-color:#ed772f; color:#171a33; box-shadow:0 2px 0 #a94d12, 0 0 0 4px rgba(237,119,47,.35); transform:translateY(3px); }
@media (max-width:760px) { .nf-top { grid-template-columns:1fr; } }
.nf-btn.red { background:#c62828; border-color:#c62828; box-shadow:0 5px 0 #7f1414; }
.nf-btn.small { padding:6px 9px; margin:0 6px 5px 0; }
.nf-btn.small:hover { animation:none; }
.nf-panel { background:#fff; border:1px solid #e6e8f2; border-radius:20px; box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); overflow-x:auto; padding:8px 12px; }
.nf-panel th { font-weight:700; color:#202973; }
`;

function DataTable({ heads, children }) {
  return (
    <div className="nf-panel">
      <Table size="small">
        <TableHead><TableRow>{heads.map(h => <TableCell key={h}>{h}</TableCell>)}</TableRow></TableHead>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

function Attempts({ rows, showStudent }) {
  if (!rows) return <p>Loading...</p>;
  if (rows.length === 0) return <p>No quiz attempts yet.</p>;
  const score = (s, total) => (s == null ? '-' : total ? `${s} / ${total}` : s);
  return (
    <DataTable heads={[...(showStudent ? ['Student'] : []), 'Quiz', 'Section A', 'Section B', 'Section C', 'Total', 'Status']}>
      {rows.map((a, i) => (
        <TableRow key={i} hover>
          {showStudent && <TableCell>{a.student_name}</TableCell>}
          <TableCell>{a.quiz_title}</TableCell>
          <TableCell>{score(a.section_a_score, a.section_a_total)}</TableCell>
          <TableCell>{score(a.section_b_score, a.section_b_total)}</TableCell>
          <TableCell>{score(a.section_c_score, a.section_c_total)}</TableCell>
          <TableCell><b>{score(a.total_score ?? (a.section_a_score + a.section_b_score), a.grand_total)}</b></TableCell>
          <TableCell>{a.status === 'fully_marked' ? 'Marked' : 'Pending'}</TableCell>
        </TableRow>
      ))}
    </DataTable>
  );
}

function AdminDashboard() {
  const { user: me } = useAuth();
  const [stats, setStats] = useState({ total_users: 0, total_courses: 0, total_enrollments: 0, total_lessons: 0 });
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [allAttempts, setAllAttempts] = useState(null);
  const [studentAttempts, setStudentAttempts] = useState(null);
  const [dialog, setDialog] = useState(null); // { type, item }
  const [newRole, setNewRole] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');

  const [active, setActive] = useState('');
  const mark = (base, key) => (active === key ? `${base} on` : base);

  const notify = (type, text) => { setMessageType(type); setMessage(text); };

  const fetchData = async () => {
    try {
      const [u, s] = await Promise.all([
        axios.get(`${API}/api/admin/users`, auth()),
        axios.get(`${API}/api/admin/stats`, auth())
      ]);
      setUsers(u.data.users);
      setCourses(u.data.courses);
      setStats(s.data);
    } catch (err) {
      notify('error', 'Error loading admin data.');
    }
  };

  useEffect(() => {
    fetchData();
    axios.get(`${API}/api/quiz/all-attempts`, auth())
      .then(res => setAllAttempts(res.data))
      .catch(err => { console.log(err); setAllAttempts([]); });
  }, []);

  const viewResults = async (student) => {
    setStudentAttempts(null);
    setDialog({ type: 'results', item: student });
    try {
      const res = await axios.get(`${API}/api/quiz/my-results/${student.id}`, auth());
      setStudentAttempts(res.data);
    } catch (err) {
      setStudentAttempts([]);
    }
  };

  const confirm = async () => {
    const { type, item } = dialog;
    try {
      if (type === 'user') await axios.delete(`${API}/api/admin/users/${item.id}`, auth());
      if (type === 'course') await axios.delete(`${API}/api/courses/${item.id}`, auth());
      if (type === 'role') await axios.put(`${API}/api/admin/users/${item.id}/role`, { role: newRole }, auth());
      notify('success', type === 'role' ? `Role updated to "${newRole}".` : `"${item.name || item.title}" deleted.`);
      fetchData();
    } catch (err) {
      notify('error', type === 'role' ? 'Error updating role.' : `Error deleting ${type}.`);
    }
    setDialog(null);
  };

  const type = dialog?.type;
  const item = dialog?.item;
  const titles = { user: 'Delete user', course: 'Delete course', role: 'Change user role', results: `Quiz results: ${item?.name}` };
  const statList = [
    [PeopleIcon, stats.total_users, 'users'],
    [MenuBookIcon, stats.total_courses, 'courses'],
    [SchoolIcon, stats.total_enrollments, 'enrolments'],
    [PlayLessonIcon, stats.total_lessons, 'lessons']
  ];

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap">
        <div className="nf-badge"><AdminPanelSettingsIcon fontSize="small" />Admin Dashboard</div>
        <h1>Welcome, {me?.name || 'Admin'}!</h1>
        <p style={{ marginTop: 12 }}>Manage users, roles and courses, and follow quiz performance.</p>

        <div className="nf-stats">
          {statList.map(([Icon, value, label]) => (
            <div className="nf-stat" key={label}><Icon /><span className="nf-num">{value}</span>{label}</div>
          ))}
        </div>

        {message && <Alert severity={messageType} onClose={() => setMessage('')}>{message}</Alert>}

        <div className="nf-head"><h2><PeopleIcon />All users</h2></div>
        <DataTable heads={['Name', 'Role', 'Actions']}>
          {users.map(u => (
            <TableRow key={u.id} hover>
              <TableCell><b>{u.name}</b><br />{u.email}</TableCell>
              <TableCell>{u.role}</TableCell>
              <TableCell>
                {u.role === 'student' && (
                  <button className={mark('nf-btn ghost small', `results-${u.id}`)} aria-label="View quiz results" title="Quiz results" onClick={() => { setActive(`results-${u.id}`); viewResults(u); }}><QuizIcon fontSize="small" /></button>
                )}
                <button className={mark('nf-btn small', `role-${u.id}`)} aria-label="Edit role" title="Edit role" onClick={() => { setActive(`role-${u.id}`); setNewRole(u.role); setDialog({ type: 'role', item: u }); }}><EditIcon fontSize="small" /></button>
                <button className={mark('nf-btn red small', `user-${u.id}`)} aria-label="Delete user" title="Delete user" onClick={() => { setActive(`user-${u.id}`); setDialog({ type: 'user', item: u }); }}><DeleteIcon fontSize="small" /></button>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>

        <div className="nf-head"><h2><MenuBookIcon />All courses</h2></div>
        <DataTable heads={['Title', 'Students', 'Lessons', 'Actions']}>
          {courses.map(c => (
            <TableRow key={c.id} hover>
              <TableCell><b>{c.title}</b></TableCell>
              <TableCell>{c.total_students}</TableCell>
              <TableCell>{c.total_lessons}</TableCell>
              <TableCell>
                <button className={mark('nf-btn red small', `course-${c.id}`)} aria-label="Delete course" title="Delete course" onClick={() => { setActive(`course-${c.id}`); setDialog({ type: 'course', item: c }); }}><DeleteIcon fontSize="small" /></button>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>

        <div className="nf-head"><h2><QuizIcon />All quiz attempts</h2></div>
        <Attempts rows={allAttempts} showStudent />
      </div>

      <Dialog open={!!dialog} onClose={() => setDialog(null)} maxWidth={type === 'results' ? 'md' : 'sm'} fullWidth>
        <DialogTitle>{titles[type]}</DialogTitle>
        <DialogContent>
          {type === 'results' && <Attempts rows={studentAttempts} />}
          {type === 'user' && <p>Delete {item.name} ({item.email}) and all their data? This cannot be undone.</p>}
          {type === 'course' && <p>Delete "{item.title}" with all its lessons and sections? This cannot be undone.</p>}
          {type === 'role' && (
            <label>Role for {item.name}:{' '}
              <select value={newRole} onChange={e => setNewRole(e.target.value)} style={{ font: 'inherit', padding: 8 }}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          )}
        </DialogContent>
        <DialogActions style={{ padding: '12px 24px 24px', gap: 8 }}>
          <button className="nf-btn ghost" onClick={() => setDialog(null)}>{type === 'results' ? 'Close' : 'Cancel'}</button>
          {type !== 'results' && (
            <button className={type === 'role' ? 'nf-btn' : 'nf-btn red'} onClick={confirm}>
              {type === 'role' ? 'Save role' : titles[type]}
            </button>
          )}
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default AdminDashboard;