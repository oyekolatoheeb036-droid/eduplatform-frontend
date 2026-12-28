import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import SchoolIcon from '@mui/icons-material/School';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import QuizIcon from '@mui/icons-material/Quiz';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SearchIcon from '@mui/icons-material/Search';
import CalculateIcon from '@mui/icons-material/Calculate';
import AssessmentIcon from '@mui/icons-material/Assessment';

const API = process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com';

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
`;

function Art({ title = '' }) {
  if (/\bsets?\b|venn/i.test(title)) {
    return (
      <svg width="130" height="80" viewBox="0 0 130 80" aria-hidden="true">
        <circle cx="48" cy="40" r="34" fill="#202973" opacity="0.85" />
        <circle cx="82" cy="40" r="34" fill="#ed772f" opacity="0.75" />
      </svg>
    );
  }
  return <span aria-hidden="true">+ − × ÷</span>;
}

function Dashboard() {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [quizMeta, setQuizMeta] = useState({});
  const [progress, setProgress] = useState({});
  const [cbt, setCbt] = useState([]);
  const cbtPct = r => (r.total ? Math.round((r.score * 100) / r.total) : 0);
  const navigate = useNavigate();
  const { user } = useAuth();
  const student_id = user?.id;
  const studentName = user?.name || 'Student';

  useEffect(() => {
    if (!student_id) return;
    const auth = { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } };

    axios.get(`${API}/api/waec/cbt`, auth)
      .then(res => setCbt(res.data))
      .catch(err => console.log(err));

    axios.get(`${API}/api/enrollments/${student_id}`, auth)
      .then(res => {
        setEnrolledCourses(res.data);
        res.data.forEach(course => {
          axios.get(`${API}/api/progress/${student_id}/${course.id}`, auth)
            .then(p => setProgress(prev => ({ ...prev, [course.id]: p.data })))
            .catch(err => console.log(err));
        });
      })
      .catch(err => console.log(err));

    axios.get(`${API}/api/quiz/my-results/${student_id}`, auth)
      .then(async res => {
        setQuizResults(res.data);
        const meta = {};
        for (const result of res.data) {
          try {
            const qRes = await axios.get(`${API}/api/quiz/lesson/${result.quiz_id || ''}`);
            if (qRes.data && qRes.data.questions) {
              meta[result.id] = { total_marks: qRes.data.questions.reduce((s, q) => s + (q.marks || 1), 0) };
            }
          } catch (e) {}
        }
        setQuizMeta(meta);
      })
      .catch(err => console.log(err));
  }, [student_id]);

  const passedCount = quizResults.filter(r => {
    const total = quizMeta[r.id]?.total_marks;
    return r.status === 'fully_marked' && total && r.total_score >= total * 0.5;
  }).length;

  const percent = c => Number(progress[c.id]?.percentage || 0);
  const action = c => percent(c) >= 100 ? 'Review course' : percent(c) > 0 ? 'Continue learning' : 'Start course';
  const open = c => navigate(`/courses/${c.id}/lessons`);
  const next =
    enrolledCourses.find(c => percent(c) > 0 && percent(c) < 100) ||
    enrolledCourses.find(c => percent(c) < 100) ||
    enrolledCourses[0];

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap">
        <div className="nf-top">
          <div>
            <div className="nf-badge"><SchoolIcon fontSize="small" />Student Dashboard</div>
            <h1>Welcome, {studentName}!</h1>
            <p style={{ marginTop: 12 }}>We're glad you're here. Continue your courses, take quizzes and track your progress.</p>
          </div>
          <div className="nf-next">
            <h2>{next ? next.title : 'Pick your first course'}</h2>
            <p>
              {next
                ? `${progress[next.id]?.completed_count || 0} of ${progress[next.id]?.total_lessons || 0} lessons done`
                : 'Your progress will appear here.'}
            </p>
            <button className="nf-btn orange" onClick={() => (next ? open(next) : navigate('/courses'))}>
              {next ? <PlayArrowIcon fontSize="small" /> : <SearchIcon fontSize="small" />}
              {next ? action(next) : 'Browse courses'}
            </button>
          </div>
        </div>

        <div className="nf-stats">
          <div className="nf-stat"><MenuBookIcon /><span className="nf-num">{enrolledCourses.length}</span>courses</div>
          <div className="nf-stat"><QuizIcon /><span className="nf-num">{quizResults.length}</span>quizzes taken</div>
          <div className="nf-stat"><CheckCircleIcon /><span className="nf-num">{passedCount}</span>quizzes passed</div>
        </div>

        <div className="nf-head">
          <h2><MenuBookIcon />My courses</h2>
          <button className="nf-btn ghost" onClick={() => navigate('/courses')}><SearchIcon fontSize="small" />Browse courses</button>
        </div>
        {enrolledCourses.length === 0 && <p>You have no courses yet. Browse courses to enrol in your first one.</p>}
        <div className="nf-grid">
          {enrolledCourses.map(c => (
            <div className="nf-card" key={c.id}>
              <div className="nf-art"><Art title={c.title} /></div>
              <div className="nf-body">
                <h3>{c.title}</h3>
                <p className="nf-clamp">{c.description}</p>
                <div className="nf-progress">
                  <div className="nf-ring" style={{ background: `conic-gradient(#ed772f ${percent(c)}%, #e6e8f2 0)` }}>
                    <span>{percent(c)}%</span>
                  </div>
                  {progress[c.id]?.completed_count || 0} of {progress[c.id]?.total_lessons || 0} lessons
                </div>
                <button className="nf-btn" onClick={() => open(c)}><PlayArrowIcon fontSize="small" />{action(c)}</button>
              </div>
            </div>
          ))}
        </div>

        <div className="nf-head">
          <h2><AssessmentIcon />My CBT</h2>
          <button className="nf-btn ghost" onClick={() => navigate('/waec/cbt/history')}>View all</button>
        </div>
        <div className="nf-card">
          <div className="nf-body">
            {cbt.length === 0 ? (
              <p>No WAEC CBT practice finished yet.</p>
            ) : (
              <>
                <div className="nf-row">
                  <span><span className="nf-num">{cbt.length}</span> practices</span>
                  <span><span className="nf-num">{Math.round(cbt.reduce((s, r) => s + cbtPct(r), 0) / cbt.length)}%</span> average</span>
                  <span><span className="nf-num">{Math.max(...cbt.map(cbtPct))}%</span> best</span>
                </div>
                {cbt.slice(0, 3).map(r => (
                  <div className="nf-row" key={r.id}>
                    <span className="nf-clamp">{r.mode === 'topic' ? (r.topics || []).join(', ') : 'Full paper'} ({new Date(r.submitted_at).toLocaleDateString('en-NG')})</span>
                    <b>{r.score} / {r.total}</b>
                  </div>
                ))}
              </>
            )}
            <button className="nf-btn" onClick={() => navigate('/waec/cbt')}><PlayArrowIcon fontSize="small" />Practise CBT</button>
          </div>
        </div>

        <div className="nf-head"><h2><CalculateIcon />Maths tools</h2></div>
        <div className="nf-grid">
          <div className="nf-card">
            <div className="nf-art">
              <svg width="100" height="80" viewBox="0 0 100 80" aria-hidden="true">
                <path d="M15 10 Q50 130 85 10" fill="none" stroke="#202973" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </div>
            <div className="nf-body">
              <h3>Quadratic Explorer</h3>
              <p>Plot points, draw curves and learn quadratic graphs step by step with AI guidance.</p>
              <button className="nf-btn" onClick={() => navigate('/math-tools/quadratic-explorer')}><CalculateIcon fontSize="small" />Open explorer</button>
            </div>
          </div>
        </div>

        {quizResults.length > 0 && (
          <>
            <div className="nf-head"><h2><AssessmentIcon />Quiz results</h2></div>
            <div className="nf-grid">
              {quizResults.map(r => (
                <div className="nf-card" key={r.id}>
                  <div className="nf-body">
                    <h3>{r.quiz_title}</h3>
                    <div className="nf-num">
                      {r.total_score ?? (r.section_a_score + r.section_b_score)} / {r.grand_total || '?'}
                    </div>
                    {r.section_a_score !== null && (
                      <div className="nf-row"><span>Section A (MCQ)</span><b>{r.section_a_score} / {r.section_a_total || '?'}</b></div>
                    )}
                    {r.section_b_score !== null && (
                      <div className="nf-row"><span>Section B (Theory)</span><b>{r.section_b_score} / {r.section_b_total || '?'}</b></div>
                    )}
                    <div className="nf-row">
                      <span>Section C (Handwritten)</span>
                      <b>{r.section_c_score !== null ? `${r.section_c_score} / ${r.section_c_total || '?'}` : 'Pending'}</b>
                    </div>
                    <p>{r.status === 'fully_marked' ? 'Fully marked' : 'Score so far, awaiting Section C'}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;