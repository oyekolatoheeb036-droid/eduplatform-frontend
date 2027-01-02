import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Container, Box, CircularProgress, Alert } from '@mui/material';
import { API } from '../config';
import WaecSearch from '../components/WaecSearch';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const CREAM = '#FDF3E2';
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const BODY = "'Inter', sans-serif";

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const CSS = `
.wh-root{font-family:${BODY};}

/* ---------- HERO ---------- */
.wh-hero{position:relative;border-radius:24px;padding:36px;margin-bottom:46px;color:#fff;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:16px;perspective:1000px;
  background:radial-gradient(circle at 82% 18%,rgba(237,119,47,.38),transparent 45%),linear-gradient(135deg,${NAVY} 0%,#141a4d 70%);
  box-shadow:0 26px 40px -14px rgba(32,41,115,.6);}
.wh-hero::before{content:'';position:absolute;inset:0;pointer-events:none;
  background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);
  background-size:36px 36px;}
.wh-hero-text{position:relative;z-index:2;max-width:430px}
.wh-pill{display:inline-block;background:${CREAM};color:${ORANGE};font-weight:700;font-size:.72rem;letter-spacing:.12em;padding:5px 12px;border-radius:999px;margin-bottom:14px}
.wh-title{font-family:${HEAD};font-weight:700;font-size:clamp(1.9rem,4.5vw,2.8rem);line-height:1.05;margin:0 0 10px;
  text-shadow:0 2px 0 #0f1440,0 4px 0 rgba(15,20,64,.6),0 12px 18px rgba(0,0,0,.35)}
.wh-sub{margin:0 0 16px;opacity:.88;line-height:1.5}
.wh-chips{display:flex;gap:10px;flex-wrap:wrap}
.wh-chip{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);padding:6px 12px;border-radius:999px;font-size:.82rem;font-weight:600}

.wh-scene{position:relative;width:280px;height:240px;flex:none;transform-style:preserve-3d;
  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .12s ease-out}
.wh-cube{position:absolute;left:50%;top:50%;width:110px;height:110px;margin:-55px 0 0 -55px;transform-style:preserve-3d;animation:whSpin 16s linear infinite}
.wh-face{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:${HEAD};font-weight:700;font-size:3rem;
  color:#fff;background:linear-gradient(145deg,#f58a40,${ORANGE});border:2px solid rgba(255,255,255,.55);border-radius:14px;box-shadow:inset 0 0 22px rgba(255,255,255,.25)}
.wh-face:nth-child(even){background:linear-gradient(145deg,#fff8ec,${CREAM});color:${NAVY}}
.wh-face:nth-child(1){transform:translateZ(55px)}
.wh-face:nth-child(2){transform:rotateY(180deg) translateZ(55px)}
.wh-face:nth-child(3){transform:rotateY(90deg) translateZ(55px)}
.wh-face:nth-child(4){transform:rotateY(-90deg) translateZ(55px)}
.wh-face:nth-child(5){transform:rotateX(90deg) translateZ(55px)}
.wh-face:nth-child(6){transform:rotateX(-90deg) translateZ(55px)}
.wh-sym{position:absolute;font-family:${HEAD};font-weight:700;color:#fff;opacity:.92;
  text-shadow:0 0 18px rgba(237,119,47,.85),0 4px 10px rgba(0,0,0,.4);animation:whFloat 5s ease-in-out infinite}
@keyframes whSpin{0%{transform:rotateX(-24deg) rotateY(0deg)}50%{transform:rotateX(16deg) rotateY(180deg)}100%{transform:rotateX(-24deg) rotateY(360deg)}}
@keyframes whFloat{0%,100%{transform:translateZ(var(--z)) translateY(0)}50%{transform:translateZ(var(--z)) translateY(-14px)}}

/* ---------- YEAR SLABS ---------- */
.wh-years{display:grid;grid-template-columns:repeat(2,1fr);gap:46px 30px;padding:8px 28px 26px 6px;margin-bottom:38px}
@media(min-width:600px){.wh-years{grid-template-columns:repeat(3,1fr)}}
.wh-slot{position:relative;perspective:900px}
.wh-rise{animation:whRise .6s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i,0) * 70ms)}
@keyframes whRise{from{opacity:0;transform:translateY(34px) rotateX(-30deg)}}

.wh-slab{--D:22px;position:relative;height:118px;cursor:pointer;outline:none;transform-style:preserve-3d;
  transform:translateZ(var(--lift,0px)) rotateX(calc(-9deg + var(--rx,0deg))) rotateY(calc(-15deg + var(--ry,0deg)));
  transition:transform .18s ease-out}
.wh-slab--on{--front:#fff;--edge:${NAVY};--side:#aeb4d8;--top:#dfe2f4;--ex:#c9cde6;--tx:${NAVY}}
.wh-slab--active{--front:linear-gradient(145deg,#2d38a0,${NAVY} 55%,#141a4d);--edge:${ORANGE};--side:#0f1440;--top:#4150c4;--ex:${ORANGE};--tx:#fff;--lift:30px}
.wh-slot:hover .wh-slab--on{--lift:16px}
.wh-slot:hover .wh-slab--active{--lift:40px}
.wh-slot:active .wh-slab--on{--lift:0px}
.wh-slab:focus-visible .wh-front{outline:3px solid ${ORANGE};outline-offset:3px}

.wh-front{position:absolute;inset:0;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;
  transform-style:preserve-3d;background:var(--front);border:3px solid var(--edge)}
.wh-right{position:absolute;top:0;left:100%;width:var(--D);height:100%;transform-origin:left center;transform:rotateY(90deg);background:var(--side);border-radius:0 12px 12px 0}
.wh-top{position:absolute;left:0;bottom:100%;width:100%;height:var(--D);transform-origin:bottom center;transform:rotateX(90deg);background:var(--top);border-radius:12px 12px 0 0}

.wh-year{font-family:${HEAD};font-weight:700;font-size:2.2rem;line-height:1;color:var(--tx);transform:translateZ(34px);
  text-shadow:1px 1px 0 var(--ex),2px 2px 0 var(--ex),3px 3px 0 var(--ex),4px 4px 0 var(--ex),5px 5px 0 var(--ex),6px 8px 10px rgba(0,0,0,.28)}
.wh-ysub{font-size:.8rem;margin-top:8px;color:var(--tx);font-weight:600;transform:translateZ(20px)}

.wh-ground{position:absolute;left:8%;right:0;bottom:-22px;height:18px;border-radius:50%;pointer-events:none;
  background:radial-gradient(ellipse at center,rgba(32,41,115,.38),transparent 70%);transition:transform .18s,opacity .18s}
.wh-slot:hover .wh-ground{opacity:.6;transform:scaleX(.88)}

.wh-off{height:118px;border-radius:14px;border:2px dashed #cfd3e6;background:#f4f5f9;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#9aa0b8}
.wh-off .wh-year{color:#b3b8cf;text-shadow:none;transform:none}
.wh-off .wh-ysub{color:#9aa0b8;transform:none}

/* ---------- PAPER CARDS ---------- */
.wh-h2{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:1.45rem;margin:0 0 24px;display:flex;align-items:center;gap:12px}
.wh-h2::after{content:'';flex:1;height:4px;border-radius:4px;background:linear-gradient(90deg,${ORANGE},transparent)}
.wh-papers{display:grid;grid-template-columns:1fr;gap:36px;padding:0 14px 10px 0}
@media(min-width:600px){.wh-papers{grid-template-columns:1fr 1fr}}
.wh-card-slot{position:relative;perspective:1000px}
.wh-card{position:relative;height:100%;min-height:235px;padding:24px;border-radius:20px;display:flex;flex-direction:column;gap:8px;
  transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s ease-out;
  background:linear-gradient(150deg,#fff8ec,${CREAM});border:2px solid ${ORANGE};box-shadow:0 20px 30px -12px rgba(237,119,47,.5)}
.wh-card::before{content:'';position:absolute;inset:0;border-radius:inherit;background:#e9b283;transform:translateZ(-28px) translate(10px,12px)}
.wh-card::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;transform:translateZ(1px);
  background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.6),transparent 55%);opacity:var(--go,0);transition:opacity .2s}
.wh-kind{align-self:flex-start;background:${NAVY};color:#fff;font-size:.7rem;letter-spacing:.1em;font-weight:700;padding:4px 10px;border-radius:999px;transform:translateZ(36px)}
.wh-ctitle{font-family:${HEAD};font-weight:700;color:${NAVY};font-size:1.5rem;padding-right:96px;transform:translateZ(44px);text-shadow:2px 2px 0 rgba(237,119,47,.25)}
.wh-count{position:absolute;top:14px;right:18px;display:flex;flex-direction:column;align-items:flex-end;transform:translateZ(64px)}
.wh-count b{font-family:${HEAD};font-size:3.4rem;line-height:1;color:${ORANGE};
  text-shadow:1px 1px 0 #c25a1b,2px 2px 0 #c25a1b,3px 3px 0 #c25a1b,4px 4px 0 #c25a1b,5px 7px 10px rgba(0,0,0,.25)}
.wh-count small{font-size:.7rem;font-weight:700;color:${NAVY};letter-spacing:.08em;text-transform:uppercase}
.wh-desc{color:#555b73;line-height:1.5;flex:1;transform:translateZ(22px)}
.wh-btn{align-self:flex-start;margin-top:8px;border:0;cursor:pointer;font-family:inherit;font-weight:700;font-size:1rem;color:#fff;
  background:linear-gradient(#f58a40,${ORANGE});padding:12px 26px;border-radius:12px;
  box-shadow:0 5px 0 #B8501A,0 12px 16px rgba(184,80,26,.35);transform:translateZ(56px);transition:transform .1s,box-shadow .1s}
.wh-btn:hover{filter:brightness(1.07)}
.wh-btn:active{transform:translateZ(56px) translateY(4px);box-shadow:0 1px 0 #B8501A}

/* ---------- MOBILE / ACCESSIBILITY ---------- */
@media(max-width:700px){
  .wh-hero{flex-direction:column;align-items:flex-start;padding:26px}
  .wh-scene{width:100%;max-width:280px;height:200px;align-self:center}
}
@media(max-width:700px){
  .wh-papers{gap:28px;padding:0 12px 10px 0}
  .wh-card-slot{perspective:none}
  .wh-card{min-height:0;height:auto;transform:none!important;transform-style:flat;
    box-shadow:8px 10px 0 #e9b283,0 18px 26px -14px rgba(237,119,47,.5)}
  .wh-card::before,.wh-card::after{display:none}
  .wh-kind,.wh-ctitle,.wh-count,.wh-desc,.wh-btn{transform:none}
  .wh-btn:active{transform:translateY(4px)}
  .wh-count{top:16px;right:20px}
  .wh-desc{flex:none}
}
/* compact cards on phones */
@media(max-width:600px){
  .wh-years{grid-template-columns:repeat(3,1fr);gap:22px 14px;padding:4px 12px 16px 2px;margin-bottom:24px}
  .wh-slab{--D:10px;height:74px}
  .wh-off{height:74px}
  .wh-year,.wh-off .wh-year{font-size:1.35rem}
  .wh-ysub{font-size:.65rem;margin-top:4px}
  .wh-h2{font-size:1.15rem;margin-bottom:14px}
  .wh-papers{gap:18px;padding:0 8px 8px 0}
  .wh-card{padding:14px;gap:6px;border-radius:14px;box-shadow:5px 6px 0 #e9b283}
  .wh-ctitle{font-size:1.1rem;padding-right:70px}
  .wh-count{top:10px;right:14px}
  .wh-count b{font-size:2rem}
  .wh-count small{font-size:.6rem}
  .wh-desc{font-size:.82rem}
  .wh-btn{font-size:.9rem;padding:9px 18px;margin-top:4px}
}
/* compact banner on phones */
@media(max-width:600px){
  .wh-hero{padding:18px;border-radius:16px;margin-bottom:20px}
  .wh-scene{display:none}
  .wh-pill{font-size:.62rem;padding:3px 9px;margin-bottom:8px}
  .wh-title{font-size:1.45rem;margin-bottom:6px}
  .wh-sub{font-size:.85rem;margin-bottom:10px}
  .wh-chip{font-size:.72rem;padding:4px 10px}
}
.wh-subjects{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px}
.wh-subject{cursor:pointer;font-family:inherit;font-weight:700;font-size:.95rem;color:${NAVY};background:#fff;border:2px solid ${NAVY};border-radius:999px;padding:8px 18px}
.wh-subject--on{background:${NAVY};color:#fff;border-color:${ORANGE}}
.wh-subject--soon{cursor:default;color:#9aa0b8;border:2px dashed #cfd3e6;background:#f4f5f9}
@media(prefers-reduced-motion:reduce){
  .wh-cube,.wh-sym,.wh-rise{animation:none}
  .wh-slab,.wh-card,.wh-scene{transition:none}
}
`;

// Tilts toward the mouse (desktop only). Sets CSS variables that the CSS above reads.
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

const SYMS = [
  { t: '∑', style: { left: '4%', top: '6%', '--z': '80px', fontSize: '2.4rem', animationDelay: '0s' } },
  { t: 'π', style: { left: '0%', top: '68%', '--z': '-60px', fontSize: '2.8rem', animationDelay: '-1.5s' } },
  { t: '√', style: { right: '2%', top: '4%', '--z': '-40px', fontSize: '2.6rem', animationDelay: '-3s' } },
  { t: 'x²', style: { right: '0%', top: '70%', '--z': '100px', fontSize: '2rem', animationDelay: '-2s' } },
  { t: '∞', style: { left: '46%', top: '-4%', '--z': '-100px', fontSize: '2rem', animationDelay: '-4s' } },
];
const CUBE = ['π', '∑', '√', '∞', 'x²', '%'];

function YearSlab({ y, has, active, sub, index, onSelect }) {
  const t = useTilt(8);

  if (!has) {
    return (
      <div className="wh-slot wh-rise" style={{ '--i': index }}>
        <div className="wh-off">
          <div className="wh-year">{y}</div>
          <div className="wh-ysub">Coming soon</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="wh-slot wh-rise"
      style={{ '--i': index }}
      ref={t.ref}
      onPointerMove={t.onPointerMove}
      onPointerLeave={t.onPointerLeave}
    >
      <div
        className={`wh-slab wh-slab--on${active ? ' wh-slab--active' : ''}`}
        role="button"
        tabIndex={0}
        aria-pressed={active}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
      >
        <div className="wh-front">
          <div className="wh-year">{y}</div>
          <div className="wh-ysub">{sub}</div>
        </div>
        <div className="wh-right" />
        <div className="wh-top" />
      </div>
      <div className="wh-ground" />
    </div>
  );
}

function PaperCard({ p, index, onOpen }) {
  const t = useTilt(8);
  return (
    <div
      className="wh-card-slot wh-rise"
      style={{ '--i': index }}
      ref={t.ref}
      onPointerMove={t.onPointerMove}
      onPointerLeave={t.onPointerLeave}
    >
      <div className="wh-card">
        <span className="wh-kind">{p.kind === 'objective' ? 'OBJECTIVE' : 'THEORY'}</span>
        <div className="wh-ctitle">{p.kind === 'objective' ? 'Objective' : `Theory (${p.paper})`}</div>
        <div className="wh-count">
          <b>{p.question_count}</b>
          <small>questions</small>
        </div>
        <div className="wh-desc">
          {p.kind === 'objective'
            ? 'Pick an answer and get instant feedback with worked solutions.'
            : 'Attempt a question, then mark yourself against the marking scheme.'}
        </div>
        <button className="wh-btn" onClick={onOpen}>
          {p.kind === 'objective' ? 'Practise' : 'Open questions'}
        </button>
      </div>
    </div>
  );
}

export default function WaecHome() {
  const navigate = useNavigate();
  const isJamb = useLocation().pathname.startsWith('/jamb');
  const board = isJamb ? 'JAMB' : 'WAEC';
  const [params, setParams] = useSearchParams();
  const subject = params.get('subject') || 'Mathematics';
  const query = `subject=${encodeURIComponent(subject)}`;
  const [subjects, setSubjects] = useState(['Mathematics']);
  useEffect(() => {
    axios.get(`${API}/api/waec/objective/subjects?board=${board}`, { headers: authHeader() })
      .then((r) => setSubjects([...new Set(['Mathematics', ...r.data])]))
      .catch(() => {});
  }, [board]);
  const [byYear, setByYear] = useState({});
  const [year, setYear] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hero = useTilt(12);

  useEffect(() => {
    const load = async () => {
      try {
        const [theory, objective] = await Promise.all([
          isJamb ? { data: [] } : axios.get(`${API}/api/waec/exams?${query}`, { headers: authHeader() }),
          axios.get(`${API}/api/waec/objective/exams?board=${board}&${query}`, { headers: authHeader() }),
        ]);
        const map = {};
        const add = (list, kind) =>
          list.forEach((ex) => {
            if (ex.question_count > 0) {
              if (!map[ex.year]) map[ex.year] = [];
              map[ex.year].push({ ...ex, kind });
            }
          });
        add(objective.data, 'objective');
        add(theory.data, 'theory');
        setByYear(map);
        const years = Object.keys(map).map(Number).sort((a, b) => b - a);
        setYear(years[0] || null);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load WAEC papers.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isJamb, board, query]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  // Years with papers are clickable; the most recent years without papers show as "Coming soon"
  const dataYears = Object.keys(byYear).map(Number);
  const top = dataYears.length > 0 ? Math.max(...dataYears) : new Date().getFullYear();
  const allYears = [...new Set([...dataYears, ...Array.from({ length: 6 }, (_, i) => top - i)])].sort(
    (a, b) => b - a
  );
  const papers = year ? byYear[year] || [] : [];
  const allPapers = Object.values(byYear).flat();
  const totalQuestions = allPapers.reduce((s, p) => s + Number(p.question_count || 0), 0);

  return (
    <Container maxWidth="md" className="wh-root" sx={{ py: 4 }}>
      <style>{CSS}</style>

      <div
        className="wh-hero"
        ref={hero.ref}
        onPointerMove={hero.onPointerMove}
        onPointerLeave={hero.onPointerLeave}
      >
        <div className="wh-hero-text">
          <span className="wh-pill">EXAM PRACTICE</span>
          <h1 className="wh-title">{board} Past Questions</h1>
          <p className="wh-sub">
            {isJamb ? 'Choose a year, then practise the paper or study one question.' : 'Choose a paper, then pick a question to practise or study the marking scheme.'}
          </p>
          {allPapers.length > 0 && (
            <div className="wh-chips">
              <span className="wh-chip">{allPapers.length} paper{allPapers.length === 1 ? '' : 's'}</span>
              <span className="wh-chip">{totalQuestions} questions</span>
            </div>
          )}
        </div>

        <div className="wh-scene" aria-hidden="true">
          <div className="wh-cube">
            {CUBE.map((c) => (
              <div className="wh-face" key={c}>{c}</div>
            ))}
          </div>
          {SYMS.map((s) => (
            <span className="wh-sym" key={s.t} style={s.style}>{s.t}</span>
          ))}
        </div>
      </div>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {dataYears.length === 0 && !error && (
        <Alert severity="info">No {board} papers have been uploaded yet.</Alert>
      )}

      <div className="wh-subjects">
        {subjects.map((s) => (
          <button key={s} type="button" aria-pressed={s === subject}
            className={`wh-subject${s === subject ? ' wh-subject--on' : ''}`}
            onClick={() => setParams({ subject: s }, { replace: true })}>
            {s}
          </button>
        ))}
        {['English Language', 'Physics', 'Chemistry', 'Biology']
          .filter((s) => !subjects.includes(s))
          .map((s) => (
            <button key={s} type="button" disabled className="wh-subject wh-subject--soon">{s} · soon</button>
          ))}
      </div>

      <div style={{ marginBottom: 28 }}>
        <button className="wh-btn" onClick={() => navigate(`${isJamb ? '/jamb' : '/waec'}/cbt?${query}`)}>Start CBT Practice</button>
      </div>

      {!isJamb && subject === 'Mathematics' && <WaecSearch />}

      <div className="wh-years">
        {allYears.map((y, i) => (
          <YearSlab
            key={y}
            y={y}
            index={i}
            has={!!byYear[y]}
            active={y === year}
            sub={byYear[y] ? `${byYear[y].length} paper${byYear[y].length === 1 ? '' : 's'}` : ''}
            onSelect={() => setYear(y)}
          />
        ))}
      </div>

      {year && papers.length > 0 && (
        <>
          <h2 className="wh-h2">
            {year} {papers[0].subject}
          </h2>
          <div className="wh-papers">
            {papers.map((p, i) => (
              <PaperCard
                key={`${year}-${p.kind}-${p.id}`}
                p={p}
                index={i}
                onOpen={() =>
                  navigate(p.kind === 'objective' ? `${isJamb ? '/jamb' : '/waec'}/objective?exam=${p.id}&${query}` : `/waec/theory?exam=${p.id}`)
                }
              />
            ))}
          </div>
        </>
      )}
    </Container>
  );
}
