import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Container, Box, CircularProgress, Alert } from '@mui/material';
import { API } from '../config';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const CREAM = '#FDF3E2';
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const BODY = "'Inter', sans-serif";
const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const LEVEL_COLORS = { 1: '#2e9e5b', 2: ORANGE, 3: '#d6454d' };

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const CSS = `
.wo-root{font-family:${BODY};}

/* ---------- HERO ---------- */
.wo-hero{position:relative;border-radius:24px;padding:34px;margin-bottom:34px;color:#fff;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:12px;
  background:radial-gradient(circle at 85% 20%,rgba(237,119,47,.4),transparent 45%),linear-gradient(135deg,${NAVY} 0%,#141a4d 70%);
  box-shadow:0 26px 40px -14px rgba(32,41,115,.6);}
.wo-hero::before{content:'';position:absolute;inset:0;pointer-events:none;
  background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:36px 36px}
.wo-hero-text{position:relative;z-index:2;max-width:440px}
.wo-pill{display:inline-block;background:${CREAM};color:${ORANGE};font-weight:700;font-size:.72rem;letter-spacing:.12em;padding:5px 12px;border-radius:999px;margin-bottom:14px}
.wo-title{font-family:${HEAD};font-weight:700;font-size:clamp(1.8rem,4.2vw,2.6rem);line-height:1.08;margin:0 0 10px;
  text-shadow:0 2px 0 #0f1440,0 4px 0 rgba(15,20,64,.6),0 12px 18px rgba(0,0,0,.35)}
.wo-sub{margin:0 0 16px;opacity:.9;line-height:1.5}
.wo-theory{display:inline-block;color:#fff;text-decoration:none;font-weight:600;font-size:.88rem;padding:8px 14px;border-radius:999px;
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);transition:transform .12s,background .2s}
.wo-theory:hover{background:rgba(255,255,255,.22);transform:translateY(-2px)}

.wo-scene{position:relative;width:270px;height:250px;flex:none;perspective:900px}
.wo-stack{position:absolute;left:50%;top:56%;width:170px;height:56px;margin:-28px 0 0 -85px;transform-style:preserve-3d;
  transform:rotateX(calc(58deg + var(--rx,0deg))) rotateZ(calc(-32deg + var(--ry,0deg)));transition:transform .12s ease-out}
.wo-layer{position:absolute;inset:0;border-radius:12px;display:flex;align-items:center;gap:12px;padding-left:16px;
  font-family:${HEAD};font-weight:700;font-size:1.3rem;color:${NAVY};background:#fff;border:3px solid rgba(255,255,255,.65);
  box-shadow:6px 8px 0 rgba(0,0,0,.28);transform:translateZ(var(--z));animation:woBob 4.5s ease-in-out infinite;animation-delay:var(--d)}
.wo-layer i{font-style:normal;width:30px;height:30px;border-radius:50%;background:${CREAM};color:${NAVY};display:flex;align-items:center;justify-content:center;font-size:.95rem;border:2px solid ${NAVY}}
.wo-layer--hit{background:linear-gradient(145deg,#f58a40,${ORANGE});color:#fff;border-color:#fff;box-shadow:6px 8px 0 #b8501a,0 0 26px rgba(237,119,47,.8)}
.wo-layer--hit i{background:#fff;color:${ORANGE};border-color:#fff}
@keyframes woBob{0%,100%{transform:translateZ(var(--z))}50%{transform:translateZ(calc(var(--z) + 18px))}}

/* ---------- PAPER TABS ---------- */
.wo-label{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:.82rem;letter-spacing:.1em;text-transform:uppercase;margin:0 0 14px;opacity:.75}
.wo-tabs{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:28px;padding-bottom:8px}
.wo-tab{cursor:pointer;font-family:${HEAD};font-weight:700;font-size:1rem;color:${NAVY};background:#fff;border:3px solid ${NAVY};border-radius:14px;padding:12px 20px;
  box-shadow:0 6px 0 #c9cce3,0 12px 16px rgba(32,41,115,.14);transition:transform .12s,box-shadow .12s,background .2s}
.wo-tab:hover{transform:translateY(-3px);background:${CREAM}}
.wo-tab:active{transform:translateY(4px);box-shadow:0 2px 0 #c9cce3}
.wo-tab--on{color:#fff;background:linear-gradient(145deg,#2d38a0,${NAVY} 60%,#141a4d);border-color:${ORANGE};
  box-shadow:0 8px 0 #0f1440,0 18px 22px rgba(32,41,115,.4);transform:translateY(-5px)}
.wo-tab--on:hover{background:linear-gradient(145deg,#2d38a0,${NAVY} 60%,#141a4d);transform:translateY(-7px)}
.wo-tab--on:active{transform:translateY(1px);box-shadow:0 3px 0 #0f1440}

/* ---------- RESUME ---------- */
.wo-resume{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:28px;padding:18px 22px;border-radius:18px;color:#fff;
  background:linear-gradient(135deg,#2d38a0,${NAVY});border:2px solid ${ORANGE};box-shadow:0 8px 0 #0f1440,0 18px 24px rgba(32,41,115,.35)}
.wo-resume b{font-family:${HEAD};font-size:1.1rem;display:block;margin-bottom:8px}
.wo-bar{width:min(300px,60vw);height:12px;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden;box-shadow:inset 0 2px 4px rgba(0,0,0,.35)}
.wo-bar span{display:block;height:100%;border-radius:inherit;background:linear-gradient(#f58a40,${ORANGE});transition:width .5s}
.wo-bar-t{font-size:.82rem;opacity:.85;margin-top:6px}

/* ---------- TOPICS ---------- */
.wo-chips{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:30px}
.wo-chip{cursor:pointer;font-family:inherit;font-weight:600;font-size:.88rem;color:${NAVY};background:#fff;border:2px solid #c9cce3;border-radius:999px;padding:8px 16px;
  box-shadow:0 4px 0 #c9cce3;transition:transform .1s,box-shadow .1s,background .2s}
.wo-chip:hover{transform:translateY(-2px);background:${CREAM}}
.wo-chip:active{transform:translateY(3px);box-shadow:0 1px 0 #c9cce3}
.wo-chip--on{color:#fff;background:${NAVY};border-color:${NAVY};box-shadow:0 5px 0 #0f1440;transform:translateY(-2px)}
.wo-chip--on:hover{background:${NAVY}}

/* ---------- START PANEL ---------- */
.wo-start-slot{perspective:1000px;margin-bottom:46px;padding:0 14px 10px 0}
.wo-start{position:relative;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;padding:26px 28px;border-radius:22px;
  transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s ease-out;
  background:linear-gradient(150deg,#fff8ec,${CREAM});border:2px solid ${ORANGE};box-shadow:0 22px 32px -12px rgba(237,119,47,.5)}
.wo-start::before{content:'';position:absolute;inset:0;border-radius:inherit;background:#e9b283;transform:translateZ(-30px) translate(10px,12px)}
.wo-start::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;transform:translateZ(1px);
  background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.6),transparent 55%);opacity:var(--go,0);transition:opacity .2s}
.wo-start-l{display:flex;align-items:center;gap:20px;transform:translateZ(40px)}
.wo-big{font-family:${HEAD};font-weight:700;font-size:4rem;line-height:1;color:${ORANGE};
  text-shadow:1px 1px 0 #c25a1b,2px 2px 0 #c25a1b,3px 3px 0 #c25a1b,4px 4px 0 #c25a1b,5px 5px 0 #c25a1b,6px 9px 12px rgba(0,0,0,.25)}
.wo-start-t{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:1.2rem;margin-bottom:10px}
.wo-switch-row{display:flex;align-items:center;gap:10px;cursor:pointer;background:none;border:0;padding:0;font-family:inherit;font-size:.95rem;color:#555b73;font-weight:600}
.wo-switch{position:relative;width:52px;height:28px;border-radius:999px;background:#c9cce3;box-shadow:inset 0 3px 5px rgba(0,0,0,.2);transition:background .2s;flex:none}
.wo-switch i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 3px 0 #9aa0b8;transition:transform .2s}
.wo-switch--on{background:${ORANGE}}
.wo-switch--on i{transform:translateX(24px);box-shadow:0 3px 0 #b8501a}
.wo-go{border:0;cursor:pointer;font-family:inherit;font-weight:700;font-size:1.1rem;color:#fff;background:linear-gradient(#f58a40,${ORANGE});padding:15px 34px;border-radius:14px;
  box-shadow:0 6px 0 #B8501A,0 14px 18px rgba(184,80,26,.35);transform:translateZ(60px);transition:transform .1s,box-shadow .1s,filter .2s}
.wo-go:hover:not(:disabled){filter:brightness(1.07)}
.wo-go:active:not(:disabled){transform:translateZ(60px) translateY(5px);box-shadow:0 1px 0 #B8501A}
.wo-go:disabled{background:#c9cce3;box-shadow:0 6px 0 #aab0cc;color:#fff;cursor:not-allowed}

/* ---------- QUESTION GRID ---------- */
.wo-h2{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:1.35rem;margin:0 0 22px;display:flex;align-items:center;gap:12px}
.wo-h2::after{content:'';flex:1;height:4px;border-radius:4px;background:linear-gradient(90deg,${ORANGE},transparent)}
.wo-qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 18px;padding:0 8px 16px 0}
.wo-q{display:block;text-decoration:none;position:relative;padding:14px 14px 16px;border-radius:16px;background:#fff;border:2px solid #c9cce3;
  box-shadow:0 6px 0 #c9cce3,0 12px 16px rgba(32,41,115,.1);transform:perspective(700px);
  transition:transform .15s,box-shadow .15s,border-color .2s;animation:woRise .5s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i,0) * 35ms)}
.wo-q:hover{transform:perspective(700px) translateY(-6px) rotateX(7deg) rotateY(-5deg);border-color:${ORANGE};box-shadow:0 12px 0 #e9b283,0 22px 24px rgba(237,119,47,.25)}
.wo-q:active{transform:perspective(700px) translateY(3px);box-shadow:0 2px 0 #c9cce3}
.wo-qn{font-family:${HEAD};font-weight:700;font-size:1.9rem;line-height:1;color:${NAVY};margin-bottom:8px;
  text-shadow:1px 1px 0 #c9cce3,2px 2px 0 #c9cce3,3px 3px 0 #c9cce3,4px 5px 6px rgba(0,0,0,.18)}
.wo-qt{font-size:.78rem;color:#555b73;line-height:1.3;min-height:2.1em;margin-bottom:8px}
.wo-lv{display:inline-flex;align-items:center;gap:6px;font-size:.72rem;font-weight:700;color:#555b73}
.wo-lv::before{content:'';width:10px;height:10px;border-radius:50%;background:var(--lc);box-shadow:0 2px 0 rgba(0,0,0,.2)}
.wo-empty{padding:28px;border-radius:16px;border:2px dashed #cfd3e6;color:#555b73;text-align:center}
@keyframes woRise{from{opacity:0;transform:perspective(700px) translateY(30px) rotateX(-25deg)}}

/* ---------- MOBILE / ACCESSIBILITY ---------- */
@media(max-width:700px){
  .wo-hero{flex-direction:column;align-items:flex-start;padding:24px}
  .wo-scene{align-self:center;height:220px}
  .wo-start{padding:22px}
}
/* compact layout on phones */
@media(max-width:600px){
  .wo-hero{padding:18px;border-radius:16px;margin-bottom:20px}
  .wo-scene{display:none}
  .wo-pill{font-size:.62rem;padding:3px 9px;margin-bottom:8px}
  .wo-title{font-size:1.4rem;margin-bottom:6px}
  .wo-sub{font-size:.85rem;margin-bottom:10px}
  .wo-theory{font-size:.76rem;padding:6px 11px}
  .wo-tabs{gap:10px;margin-bottom:18px}
  .wo-tab{font-size:.82rem;padding:8px 12px;border-width:2px}
  .wo-resume{padding:14px;margin-bottom:18px}
  .wo-chips{gap:8px;margin-bottom:20px}
  .wo-chip{font-size:.76rem;padding:5px 11px}
  .wo-start-slot{margin-bottom:26px;padding:0 6px 8px 0}
  .wo-start{padding:14px;gap:12px}
  .wo-big{font-size:2.4rem}
  .wo-start-t{font-size:.95rem;margin-bottom:6px}
  .wo-go{font-size:.92rem;padding:10px 20px}
  .wo-h2{font-size:1.1rem;margin-bottom:14px}
  .wo-qgrid{grid-template-columns:repeat(3,1fr);gap:14px 10px}
  .wo-q{padding:9px;border-radius:12px}
  .wo-qn{font-size:1.25rem;margin-bottom:5px}
  .wo-qt{font-size:.66rem;margin-bottom:5px;overflow-wrap:anywhere}
  .wo-lv{font-size:.62rem}
}
@media(prefers-reduced-motion:reduce){
  .wo-layer,.wo-q{animation:none}
  .wo-start,.wo-stack,.wo-q{transition:none}
}
`;

// Tilts toward the mouse (desktop only) by setting CSS variables the CSS above reads.
function useTilt(max) {
  const ref = useRef(null);
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onPointerMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - py) * max * 2).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * max * 2).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--go', '1');
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--go', '0');
  };

  return { ref, onPointerMove, onPointerLeave };
}

const LAYERS = [
  { l: 'A', z: '138px', d: '0s' },
  { l: 'B', z: '92px', d: '-1.1s' },
  { l: 'C', z: '46px', d: '-2.2s', hit: true },
  { l: 'D', z: '0px', d: '-3.3s' },
];

export default function WaecObjective() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isJamb = pathname.startsWith('/jamb');
  const subject = new URLSearchParams(search).get('subject') || 'Mathematics';
  const board = isJamb ? 'JAMB' : 'WAEC';
  const base = isJamb ? '/jamb' : '/waec/objective';
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState(null);
  const [topic, setTopic] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [resume, setResume] = useState(null);
  const [shuffle, setShuffle] = useState(false);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const hero = useTilt(10);
  const startTilt = useTilt(6);
const initialTopic = useRef(new URLSearchParams(window.location.search).get('topic'));

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/waec/objective/exams?board=${board}&subject=${encodeURIComponent(subject)}`, { headers: authHeader() });
        setExams(res.data);
        const wanted = Number(new URLSearchParams(window.location.search).get('exam'));
        const pick = res.data.find((x) => x.id === wanted) || res.data[0];
        if (pick) setExamId(pick.id);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load objective papers.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [board, subject]);

  useEffect(() => {
  if (!examId) return;
  const loadQuestions = async () => {
    try {
      const [list, active] = await Promise.all([
        axios.get(`${API}/api/waec/objective/exams/${examId}/questions`, { headers: authHeader() }),
        axios.get(`${API}/api/waec/objective/sessions/active`, {
          headers: authHeader(),
          params: { exam_id: examId },
        }),
      ]);
      setQuestions(list.data);
      setResume(active.data.session);

      const wanted = initialTopic.current;
      setTopic(wanted && list.data.some((x) => x.topic === wanted) ? wanted : 'all');
      initialTopic.current = null;

      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load questions.');
    }
  };
  loadQuestions();
}, [examId]);

  const startPractice = async () => {
    setStarting(true);
    setError('');
    try {
      const body = { exam_id: examId, random: shuffle };
      if (topic !== 'all') body.topic = topic;
      const res = await axios.post(`${API}/api/waec/objective/sessions`, body, { headers: authHeader() });
      navigate(`${base}/practice/${res.data.session_id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start practice.');
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const topics = [...new Set(questions.map((q) => q.topic).filter(Boolean))].sort();
  const shown = topic === 'all' ? questions : questions.filter((q) => q.topic === topic);
  const pct = resume && resume.total ? Math.round((resume.answered / resume.total) * 100) : 0;

  return (
    <Container maxWidth="md" className="wo-root" sx={{ py: 4 }}>
      <style>{CSS}</style>

      <div
        className="wo-hero"
        ref={hero.ref}
        onPointerMove={hero.onPointerMove}
        onPointerLeave={hero.onPointerLeave}
      >
        <div className="wo-hero-text">
          <span className="wo-pill">OBJECTIVE PRACTICE</span>
          <h1 className="wo-title">{board} {subject}</h1>
          <p className="wo-sub">
            Practise one question at a time. You see right or wrong straight away, with the full worked
            solution, and your score at the end.
          </p>
          <Link className="wo-theory" to={`${isJamb ? '/jamb' : '/waec'}?subject=${encodeURIComponent(subject)}`}>{isJamb ? 'Back to all JAMB years' : 'Looking for theory questions and marking schemes?'}</Link>
        </div>

        <div className="wo-scene" aria-hidden="true">
          <div className="wo-stack">
            {LAYERS.map((x) => (
              <div
                key={x.l}
                className={`wo-layer${x.hit ? ' wo-layer--hit' : ''}`}
                style={{ '--z': x.z, '--d': x.d }}
              >
                <i>{x.hit ? '✓' : x.l}</i>
                {x.hit ? 'Correct!' : `Option ${x.l}`}
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {exams.length === 0 && !error && (
        <Alert severity="info">No objective papers have been uploaded yet.</Alert>
      )}

      {exams.length > 0 && (
        <>
          <p className="wo-label">Choose paper</p>
          <div className="wo-tabs">
            {exams.map((ex) => (
              <button
                key={ex.id}
                type="button"
                aria-pressed={ex.id === examId}
                className={`wo-tab${ex.id === examId ? ' wo-tab--on' : ''}`}
                onClick={() => setExamId(ex.id)}
              >
                {isJamb ? `JAMB ${ex.year} ${ex.subject}` : `${ex.year} ${ex.subject} (${ex.paper})`}
              </button>
            ))}
          </div>

          {resume && (
            <div className="wo-resume">
              <div>
                <b>Pick up where you left off</b>
                <div className="wo-bar"><span style={{ width: `${pct}%` }} /></div>
                <div className="wo-bar-t">
                  You have an unfinished practice session ({resume.answered} of {resume.total} answered).
                </div>
              </div>
              <button
                type="button"
                className="wo-go"
                style={{ transform: 'none' }}
                onClick={() => navigate(`${base}/practice/${resume.session_id}`)}
              >
                Resume
              </button>
            </div>
          )}

          <p className="wo-label">Topic</p>
          <div className="wo-chips">
            <button
              type="button"
              className={`wo-chip${topic === 'all' ? ' wo-chip--on' : ''}`}
              onClick={() => setTopic('all')}
            >
              All topics
            </button>
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                className={`wo-chip${topic === t ? ' wo-chip--on' : ''}`}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div
            className="wo-start-slot"
            ref={startTilt.ref}
            onPointerMove={startTilt.onPointerMove}
            onPointerLeave={startTilt.onPointerLeave}
          >
            <div className="wo-start">
              <div className="wo-start-l">
                <div className="wo-big">{shown.length}</div>
                <div>
                  <div className="wo-start-t">
                    Practice {shown.length} question{shown.length === 1 ? '' : 's'}
                    {topic !== 'all' ? ` on ${topic}` : ''}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={shuffle}
                    className="wo-switch-row"
                    onClick={() => setShuffle(!shuffle)}
                  >
                    <span className={`wo-switch${shuffle ? ' wo-switch--on' : ''}`}><i /></span>
                    Shuffle the order
                  </button>
                </div>
              </div>
              <button
                type="button"
                className="wo-go"
                disabled={starting || shown.length === 0}
                onClick={startPractice}
              >
                Start practice
              </button>
            </div>
          </div>

          <h2 className="wo-h2">Or study one question</h2>
          {shown.length === 0 ? (
            <div className="wo-empty">No questions match this filter.</div>
          ) : (
            <div className="wo-qgrid">
              {shown.map((q, i) => (
  <Link
    key={q.id}
    to={`${base}/question/${q.id}${topic !== 'all' ? `?topic=${encodeURIComponent(topic)}` : ''}`}
    className="wo-q"
    style={{ '--i': Math.min(i, 14) }}
  >
    <div className="wo-qn">Q{q.number}</div>
    <div className="wo-qt">{q.topic || ' '}</div>
    {LEVELS[q.difficulty] && (
      <span className="wo-lv" style={{ '--lc': LEVEL_COLORS[q.difficulty] }}>
        {LEVELS[q.difficulty]}
      </span>
    )}
  </Link>
))}
            </div>
          )}
        </>
      )}
    </Container>
  );
}
