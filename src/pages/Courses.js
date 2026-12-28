import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';

const API = process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com';
const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
const tags = ['Algebra', 'Calculus', 'WAEC Maths', 'JAMB Prep', 'Statistics', 'Geometry'];
const symbols = ['+ − × ÷', 'x² + y²', '∫ dx', 'π r²', 'Σ n', '△ ∠'];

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
.nf-search { display:flex; align-items:center; gap:10px; max-width:600px; margin-top:22px; padding:12px 16px; background:#fff; border:2px solid #202973; border-radius:14px; box-shadow:0 5px 0 #202973; }
.nf-search input { flex:1; min-width:0; border:0; outline:0; font:400 16px 'Figtree',sans-serif; }
.nf-search:focus-within { border-color:#ed772f; }
.nf-tags { display:flex; flex-wrap:wrap; gap:14px; margin-top:22px; }
.nf-btn.ghost.on { background:#ed772f; border-color:#ed772f; color:#171a33; box-shadow:0 5px 0 #a94d12; }
.nf-meta { display:flex; flex-wrap:wrap; gap:16px; margin-top:auto; font-weight:600; }
.nf-meta span, .nf-enrolled { display:inline-flex; align-items:center; gap:6px; }
.nf-enrolled { color:#1b6b2a; font-weight:700; }
`;

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [enrolled, setEnrolled] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth();
  const student_id = user?.id;

  useEffect(() => {
    axios.get(`${API}/api/courses`)
      .then(res => setCourses(res.data))
      .catch(() => { setMessageType('error'); setMessage('Could not load courses. Please refresh the page.'); })
      .finally(() => setLoading(false));

    if (student_id) {
      axios.get(`${API}/api/enrollments/${student_id}`, auth())
        .then(res => setEnrolled(res.data.map(c => c.id)))
        .catch(err => console.log(err));
    }
  }, [student_id]);

  const query = search.toLowerCase();
  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(query) || c.description?.toLowerCase().includes(query)
  );

  const enroll = async (course_id) => {
    if (!user) {
      setMessageType('error');
      setMessage('Please log in first to enrol in a course.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    try {
      await axios.post(`${API}/api/enrollments`, { student_id, course_id }, auth());
      setMessageType('success');
      setMessage('You are now enrolled in this course.');
      setEnrolled(prev => [...prev, course_id]);
    } catch (err) {
      setMessageType('error');
      setMessage(err.response?.data?.error || 'Enrolment failed. Try again.');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap">
        <div className="nf-badge"><MenuBookIcon fontSize="small" />Courses</div>
        <h1>Find your maths course</h1>
        <p style={{ marginTop: 12 }}>Free courses to help you prepare for WAEC and JAMB.</p>

        <label className="nf-search">
          <SearchIcon />
          <input aria-label="Search courses" placeholder="Search, for example Algebra" value={search}
            onChange={e => setSearch(e.target.value)} />
        </label>
        <div className="nf-tags">
          {tags.map(tag => (
            <button key={tag} className={search === tag ? 'nf-btn ghost on' : 'nf-btn ghost'}
              aria-pressed={search === tag} onClick={() => setSearch(search === tag ? '' : tag)}>
              {tag}
            </button>
          ))}
        </div>

        {message && <Alert severity={messageType} style={{ marginTop: 24 }} onClose={() => setMessage('')}>{message}</Alert>}

        <div className="nf-head">
          <h2><MenuBookIcon />{loading ? 'Loading courses...' : `${filtered.length} course${filtered.length === 1 ? '' : 's'}`}</h2>
        </div>
        {!loading && filtered.length === 0 && <p>No courses found. Try another word or clear the search.</p>}

        <div className="nf-grid">
          {filtered.map((course, i) => {
            const joined = enrolled.includes(course.id);
            const open = () => navigate(`/courses/${course.id}/lessons`);
            return (
              <div className="nf-card" key={course.id}>
                <div className="nf-art" aria-hidden="true">{symbols[i % symbols.length]}</div>
                <div className="nf-body">
                  {joined && <span className="nf-enrolled"><CheckCircleIcon fontSize="small" />Enrolled</span>}
                  <h3>{course.title}</h3>
                  <p className="nf-clamp">{course.description || 'Structured lessons and quizzes in mathematics.'}</p>
                  <div className="nf-meta">
                    <span><MenuBookIcon fontSize="small" />{course.lesson_count ?? 0} lessons</span>
                    {course.total_duration && <span><AccessTimeIcon fontSize="small" />{course.total_duration} hrs</span>}
                    <span>Free</span>
                  </div>
                  {joined ? (
                    <button className="nf-btn" onClick={open}><PlayArrowIcon fontSize="small" />Continue learning</button>
                  ) : (
                    <>
                      <button className="nf-btn" onClick={() => enroll(course.id)}><AddIcon fontSize="small" />Enrol free</button>
                      <button className="nf-btn ghost" onClick={open}><VisibilityIcon fontSize="small" />Preview course</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Courses;