import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Container, Box, CircularProgress, Alert } from '@mui/material';
import { API } from '../config';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const CREAM = '#FDF3E2';
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const BODY = "'Inter', sans-serif";

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const CSS = `
.wp-root{font-family:${BODY};}

/* ---------- HERO ---------- */
.wp-hero{position:relative;border-radius:24px;padding:34px;margin-bottom:34px;color:#fff;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:12px;
  background:radial-gradient(circle at 85% 20%,rgba(237,119,47,.4),transparent 45%),linear-gradient(135deg,${NAVY} 0%,#141a4d 70%);
  box-shadow:0 26px 40px -14px rgba(32,41,115,.6);}
.wp-hero::before{content:'';position:absolute;inset:0;pointer-events:none;
  background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:36px 36px}
.wp-hero-text{position:relative;z-index:2;max-width:440px}
.wp-pill{display:inline-block;background:${CREAM};color:${ORANGE};font-weight:700;font-size:.72rem;letter-spacing:.12em;padding:5px 12px;border-radius:999px;margin-bottom:14px}
.wp-title{font-family:${HEAD};font-weight:700;font-size:clamp(1.8rem,4.2vw,2.6rem);line-height:1.08;margin:0 0 10px;
  text-shadow:0 2px 0 #0f1440,0 4px 0 rgba(15,20,64,.6),0 12px 18px rgba(0,0,0,.35)}
.wp-sub{margin:0 0 16px;opacity:.9;line-height:1.5}
.wp-links{display:flex;flex-wrap:wrap;gap:10px}
.wp-link{display:inline-block;color:#fff;text-decoration:none;font-weight:600;font-size:.88rem;padding:8px 14px;border-radius:999px;
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);transition:transform .12s,background .2s}
.wp-link:hover{background:rgba(255,255,255,.22);transform:translateY(-2px)}

.wp-scene{position:relative;width:270px;height:250px;flex:none;perspective:900px}
.wp-sheet{position:absolute;left:50%;top:50%;width:160px;height:200px;margin:-100px 0 0 -80px;transform-style:preserve-3d;
  transform:rotateX(calc(52deg + var(--rx,0deg))) rotateZ(calc(-26deg + var(--ry,0deg)));transition:transform .12s ease-out}
.wp-paper{position:absolute;inset:0;border-radius:10px;background-color:#fff;border:3px solid rgba(255,255,255,.7);
  background-image:repeating-linear-gradient(transparent 0 26px,#dfe2f4 26px 28px);box-shadow:8px 10px 0 rgba(0,0,0,.28);animation:wpBob 5s ease-in-out infinite}
.wp-paper::before{content:'';position:absolute;top:0;bottom:0;left:26px;width:3px;background:${ORANGE};opacity:.7}
.wp-paper--back{background:#c9cce3;background-image:none;transform:translateZ(-34px) translate(12px,10px);animation:none;box-shadow:none;border-color:#aab0cc}
.wp-paper--mid{background:${CREAM};background-image:none;transform:translateZ(-16px) translate(6px,5px);animation:none;box-shadow:none;border-color:#fff}
.wp-paper--mid::before{display:none}
.wp-mark{position:absolute;font-family:${HEAD};font-weight:700;font-size:1.05rem;padding:6px 12px;border-radius:999px;color:#fff;background:linear-gradient(#f58a40,${ORANGE});
  border:2px solid #fff;box-shadow:3px 4px 0 #b8501a,0 0 18px rgba(237,119,47,.7);transform:translateZ(var(--z));animation:wpFloat 4.2s ease-in-out infinite;animation-delay:var(--d)}
.wp-mark--c{background:${CREAM};color:${NAVY};border-color:${NAVY};box-shadow:3px 4px 0 rgba(0,0,0,.25)}
@keyframes wpBob{0%,100%{transform:translateZ(0)}50%{transform:translateZ(14px)}}
@keyframes wpFloat{0%,100%{transform:translateZ(var(--z))}50%{transform:translateZ(calc(var(--z) + 18px))}}

/* ---------- PAPER TABS ---------- */
.wp-label{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:.82rem;letter-spacing:.1em;text-transform:uppercase;margin:0 0 14px;opacity:.75}
.wp-tabs{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:28px;padding-bottom:8px}
.wp-tab{cursor:pointer;font-family:${HEAD};font-weight:700;font-size:1rem;color:${NAVY};background:#fff;border:3px solid ${NAVY};border-radius:14px;padding:12px 20px;
  box-shadow:0 6px 0 #c9cce3,0 12px 16px rgba(32,41,115,.14);transition:transform .12s,box-shadow .12s,background .2s}
.wp-tab:hover{transform:translateY(-3px);background:${CREAM}}
.wp-tab:active{transform:translateY(4px);box-shadow:0 2px 0 #c9cce3}
.wp-tab--on{color:#fff;background:linear-gradient(145deg,#2d38a0,${NAVY} 60%,#141a4d);border-color:${ORANGE};
  box-shadow:0 8px 0 #0f1440,0 18px 22px rgba(32,41,115,.4);transform:translateY(-5px)}
.wp-tab--on:hover{background:linear-gradient(145deg,#2d38a0,${NAVY} 60%,#141a4d);transform:translateY(-7px)}
.wp-tab--on:active{transform:translateY(1px);box-shadow:0 3px 0 #0f1440}

/* ---------- TOPIC CHIPS ---------- */
.wp-chips{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:34px}
.wp-chip{cursor:pointer;font-family:inherit;font-weight:600;font-size:.88rem;color:${NAVY};background:#fff;border:2px solid #c9cce3;border-radius:999px;padding:8px 16px;
  box-shadow:0 4px 0 #c9cce3;transition:transform .1s,box-shadow .1s,background .2s}
.wp-chip:hover{transform:translateY(-2px);background:${CREAM}}
.wp-chip:active{transform:translateY(3px);box-shadow:0 1px 0 #c9cce3}
.wp-chip--on{color:#fff;background:${NAVY};border-color:${NAVY};box-shadow:0 5px 0 #0f1440;transform:translateY(-2px)}
.wp-chip--on:hover{background:${NAVY}}

/* ---------- QUESTION TILES ---------- */
.wp-h2{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:1.35rem;margin:0 0 22px;display:flex;align-items:center;gap:12px}
.wp-h2::after{content:'';flex:1;height:4px;border-radius:4px;background:linear-gradient(90deg,${ORANGE},transparent)}
.wp-qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:26px 22px;padding:0 10px 18px 0}
.wp-q{display:flex;flex-direction:column;text-decoration:none;position:relative;padding:18px 18px 16px;border-radius:18px;background:#fff;border:2px solid #c9cce3;min-height:150px;
  box-shadow:0 7px 0 #c9cce3,0 14px 18px rgba(32,41,115,.1);transform:perspective(800px);
  transition:transform .15s,box-shadow .15s,border-color .2s;animation:wpRise .5s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i,0) * 40ms)}
.wp-q:hover{transform:perspective(800px) translateY(-7px) rotateX(7deg) rotateY(-5deg);border-color:${ORANGE};box-shadow:0 13px 0 #e9b283,0 24px 26px rgba(237,119,47,.25)}
.wp-q:active{transform:perspective(800px) translateY(3px);box-shadow:0 2px 0 #c9cce3}
.wp-qtop{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}
.wp-qn{font-family:${HEAD};font-weight:700;font-size:2.2rem;line-height:1;color:${NAVY};
  text-shadow:1px 1px 0 #c9cce3,2px 2px 0 #c9cce3,3px 3px 0 #c9cce3,4px 5px 7px rgba(0,0,0,.18)}
.wp-marks{flex:none;text-align:center;line-height:1;padding:7px 10px;border-radius:12px;color:#fff;background:linear-gradient(#f58a40,${ORANGE});
  box-shadow:0 4px 0 #b8501a,0 8px 10px rgba(184,80,26,.3);transition:transform .15s}
.wp-q:hover .wp-marks{transform:translateY(-3px)}
.wp-marks b{display:block;font-family:${HEAD};font-size:1.2rem}
.wp-marks small{font-size:.62rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.wp-qt{font-size:.8rem;color:#555b73;line-height:1.35;flex:1;margin-bottom:10px}
.wp-go{font-family:${HEAD};font-weight:700;font-size:.85rem;color:${ORANGE};transition:transform .15s}
.wp-q:hover .wp-go{transform:translateX(5px)}
.wp-empty{padding:28px;border-radius:16px;border:2px dashed #cfd3e6;color:#555b73;text-align:center}
@keyframes wpRise{from{opacity:0;transform:perspective(800px) translateY(30px) rotateX(-25deg)}}

/* ---------- MOBILE / ACCESSIBILITY ---------- */
@media(max-width:700px){
  .wp-hero{flex-direction:column;align-items:flex-start;padding:24px}
  .wp-scene{align-self:center;height:230px}
}
@media(prefers-reduced-motion:reduce){
  .wp-paper,.wp-mark,.wp-q{animation:none}
  .wp-sheet,.wp-q{transition:none}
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
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return { ref, onPointerMove, onPointerLeave };
}

const MARKS = [
  { t: 'M1', style: { left: '8%', top: '14%' }, z: '90px', d: '0s' },
  { t: 'A1', style: { left: '52%', top: '34%' }, z: '60px', d: '-1.4s', c: true },
  { t: 'B1', style: { left: '16%', top: '56%' }, z: '110px', d: '-2.6s' },
  { t: '✓', style: { left: '58%', top: '72%' }, z: '70px', d: '-3.4s', c: true },
];

export default function WaecPractice() {
  const [exams, setExams] = useState([]);
  const [topics, setTopics] = useState([]);
  const [examId, setExamId] = useState(null);
  const [topicId, setTopicId] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hero = useTilt(10);

  // Load the papers and topics once
  useEffect(() => {
    const load = async () => {
      try {
        const [e, t] = await Promise.all([
          axios.get(`${API}/api/waec/exams`, { headers: authHeader() }),
          axios.get(`${API}/api/waec/topics`, { headers: authHeader() }),
        ]);
        const theory = e.data.filter((x) => x.question_count > 0);
        setExams(theory);
        setTopics(t.data);
        const wanted = Number(new URLSearchParams(window.location.search).get('exam'));
        const pick = theory.find((x) => x.id === wanted) || theory[0];
        if (pick) setExamId(pick.id);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load WAEC papers.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Load the questions whenever the paper or topic changes
  useEffect(() => {
    if (!examId) return;
    const loadQuestions = async () => {
      try {
        const params = topicId === 'all' ? {} : { topic: topicId };
        const res = await axios.get(`${API}/api/waec/exams/${examId}/questions`, {
          headers: authHeader(),
          params,
        });
        setQuestions(res.data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load questions.');
      }
    };
    loadQuestions();
  }, [examId, topicId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" className="wp-root" sx={{ py: 4 }}>
      <style>{CSS}</style>

      <div
        className="wp-hero"
        ref={hero.ref}
        onPointerMove={hero.onPointerMove}
        onPointerLeave={hero.onPointerLeave}
      >
        <div className="wp-hero-text">
          <span className="wp-pill">THEORY PRACTICE</span>
          <h1 className="wp-title">WAEC Theory Questions</h1>
          <p className="wp-sub">
            Pick a question, attempt it, then mark yourself against the official marking scheme.
          </p>
          <div className="wp-links">
            <Link className="wp-link" to="/waec">&larr; All years</Link>
            <Link className="wp-link" to="/waec/objective">Practise objective (multiple-choice) questions &rarr;</Link>
          </div>
        </div>

        <div className="wp-scene" aria-hidden="true">
          <div className="wp-sheet">
            <div className="wp-paper wp-paper--back" />
            <div className="wp-paper wp-paper--mid" />
            <div className="wp-paper" />
            {MARKS.map((m) => (
              <span
                key={m.t}
                className={`wp-mark${m.c ? ' wp-mark--c' : ''}`}
                style={{ ...m.style, '--z': m.z, '--d': m.d }}
              >
                {m.t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {exams.length === 0 && !error && (
        <Alert severity="info">No theory papers have been uploaded yet.</Alert>
      )}

      {exams.length > 0 && (
        <>
          <p className="wp-label">Choose paper</p>
          <div className="wp-tabs">
            {exams.map((ex) => (
              <button
                key={ex.id}
                type="button"
                aria-pressed={ex.id === examId}
                className={`wp-tab${ex.id === examId ? ' wp-tab--on' : ''}`}
                onClick={() => setExamId(ex.id)}
              >
                {ex.year} {ex.subject} ({ex.paper})
              </button>
            ))}
          </div>

          <p className="wp-label">Topic</p>
          <div className="wp-chips">
            <button
              type="button"
              className={`wp-chip${topicId === 'all' ? ' wp-chip--on' : ''}`}
              onClick={() => setTopicId('all')}
            >
              All topics
            </button>
            {topics.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`wp-chip${topicId === t.id ? ' wp-chip--on' : ''}`}
                onClick={() => setTopicId(t.id)}
              >
                {`${t.name} (${t.question_count})`}
              </button>
            ))}
          </div>

          <h2 className="wp-h2">Pick a question</h2>
          {questions.length === 0 ? (
            <div className="wp-empty">No questions match this filter.</div>
          ) : (
            <div className="wp-qgrid">
              {questions.map((q, i) => (
                <Link
                  key={q.id}
                  to={`/waec/question/${q.id}`}
                  className="wp-q"
                  style={{ '--i': Math.min(i, 14) }}
                >
                  <div className="wp-qtop">
                    <div className="wp-qn">Q{q.number}</div>
                    <div className="wp-marks">
                      <b>{q.total_marks ?? '?'}</b>
                      <small>marks</small>
                    </div>
                  </div>
                  <div className="wp-qt">
                    {(q.topics || []).length ? q.topics.map((t) => t.name).join(', ') : ' '}
                  </div>
                  <div className="wp-go">Attempt &rarr;</div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </Container>
  );
}
