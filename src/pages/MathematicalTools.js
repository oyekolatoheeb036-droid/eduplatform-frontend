import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const API = 'https://eduplatform-api-pol1.onrender.com';

const TOOLS = [
  {
    id: 'quadratic-explorer',
    title: 'Quadratic Graphing Studio',
    description: 'Explore quadratic equations interactively — graph, roots, vertex, axis of symmetry, and AI-powered step-by-step tutoring.',
    path: '/math-tools/quadratic-explorer',
    free: true,
    premium: false,
    available: true,
    featured: true,
    popular: true,
    hasIllustration: true,
    banner: 'quadratic',
  },
  {
    id: 'linear-equations',
    title: 'Linear Equations Tool',
    description: 'Graph and solve linear equations step by step — slope, intercepts, and AI assistance for every question.',
    path: '/math-tools/linear-explorer',
    free: true,
    premium: false,
    available: true,
    featured: false,
    popular: false,
    hasIllustration: true,
    banner: 'linear',
  },
  {
    id: 'set-theory-explorer',
    title: 'Set Theory Explorer',
    description: 'Solve Venn diagram problems two ways — Formula Method or Region Method — with a live diagram and AI-powered tutoring.',
    path: '/math-tools/set-theory-explorer',
    free: true,
    premium: false,
    available: true,
    featured: false,
    popular: false,
    hasIllustration: true,
    banner: 'sets',
  },
  {
    id: 'simultaneous-equations',
    title: 'Simultaneous Equations Solver',
    description: 'Solve two equations at once — graphically and algebraically with full workings.',
    path: '/math-tools/simultaneous-equations',
    free: false,
    premium: true,
    available: false,
    featured: false,
    popular: false,
    hasIllustration: false,
    icon: (<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h12M6 9v12"/></svg>),
  },
];

// ----------------------------------------------------------------------------
// Banner illustrations — one per "hasIllustration" tool, drawn in the same
// 200x110 viewBox and navy/gold/coral palette as the original Quadratic
// banner, so all three read as one professional family rather than one
// polished hero next to two plain icon cards.
// ----------------------------------------------------------------------------

function QuadraticIllustration() {
  return (
    <svg width="200" height="110" viewBox="0 0 200 110" style={{ position: 'relative', zIndex: 1 }}>
      <line x1="20" y1="95" x2="180" y2="95" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <line x1="100" y1="10" x2="100" y2="95" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <polygon points="180,95 175,91 175,99" fill="rgba(255,255,255,0.3)" />
      <polygon points="100,10 96,15 104,15" fill="rgba(255,255,255,0.3)" />
      <path d="M 30 95 Q 50 90 65 70 Q 80 45 100 30 Q 120 45 135 70 Q 150 90 170 95" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      <circle cx="100" cy="30" r="5" fill="#F59E0B" stroke="#fff" strokeWidth="2" />
      <circle cx="55" cy="95" r="4" fill="#E0623D" stroke="#fff" strokeWidth="1.5" />
      <circle cx="145" cy="95" r="4" fill="#E0623D" stroke="#fff" strokeWidth="1.5" />
      <circle cx="100" cy="82" r="4" fill="#2F5FCC" stroke="#fff" strokeWidth="1.5" />
      <line x1="100" y1="15" x2="100" y2="90" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="4 3" />
      <text x="100" y="22" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="8" fontFamily="Inter, sans-serif" fontWeight="600">vertex</text>
      <text x="55" y="88" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="Inter, sans-serif">root</text>
      <text x="145" y="88" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="Inter, sans-serif">root</text>
    </svg>
  );
}

function LinearIllustration() {
  return (
    <svg width="200" height="110" viewBox="0 0 200 110" style={{ position: 'relative', zIndex: 1 }}>
      <line x1="20" y1="95" x2="180" y2="95" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <line x1="35" y1="10" x2="35" y2="95" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
      <polygon points="180,95 175,91 175,99" fill="rgba(255,255,255,0.3)" />
      <polygon points="35,10 31,15 39,15" fill="rgba(255,255,255,0.3)" />

      {/* the line itself */}
      <line x1="42" y1="88" x2="160" y2="24" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" opacity="0.9" />

      {/* rise/run triangle, showing slope visually */}
      <path d="M 78 66 L 78 42 L 102 42" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="70" y="56" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="7" fontFamily="Inter, sans-serif">rise</text>
      <text x="90" y="52" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="7" fontFamily="Inter, sans-serif">run</text>

      {/* y-intercept */}
      <circle cx="35" cy="72" r="4" fill="#2F5FCC" stroke="#fff" strokeWidth="1.5" />
      <text x="35" y="88" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="Inter, sans-serif" style={{ transform: 'translateY(4px)' }}>y-int</text>

      {/* x-intercept */}
      <circle cx="150" cy="95" r="4" fill="#E0623D" stroke="#fff" strokeWidth="1.5" />
      <text x="150" y="107" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="Inter, sans-serif">x-int</text>

      <text x="140" y="30" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="8" fontFamily="Inter, sans-serif" fontWeight="600">y = mx + b</text>
    </svg>
  );
}

function SetTheoryIllustration() {
  return (
    <svg width="200" height="110" viewBox="0 0 200 110" style={{ position: 'relative', zIndex: 1 }}>
      {/* universal set box */}
      <rect x="24" y="14" width="152" height="84" rx="6" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <text x="34" y="28" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="Inter, sans-serif" fontWeight="600">U</text>

      {/* two overlapping circles */}
      <circle cx="82" cy="58" r="34" fill="rgba(245,158,11,0.10)" stroke="#F59E0B" strokeWidth="2" />
      <circle cx="118" cy="58" r="34" fill="rgba(224,98,61,0.10)" stroke="#E0623D" strokeWidth="2" />

      <text x="62" y="30" textAnchor="middle" fill="#F59E0B" fontSize="11" fontFamily="Space Grotesk, sans-serif" fontWeight="700">A</text>
      <text x="138" y="30" textAnchor="middle" fill="#E0623D" fontSize="11" fontFamily="Space Grotesk, sans-serif" fontWeight="700">B</text>

      {/* overlap region + region counts, echoing the tool's own diagram */}
      <text x="66" y="62" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="9" fontFamily="'JetBrains Mono', monospace" fontWeight="700">12</text>
      <text x="100" y="62" textAnchor="middle" fill="#fff" fontSize="9" fontFamily="'JetBrains Mono', monospace" fontWeight="700">7</text>
      <text x="134" y="62" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="9" fontFamily="'JetBrains Mono', monospace" fontWeight="700">9</text>

      <text x="100" y="90" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="8" fontFamily="Inter, sans-serif">n(A ∩ B) = 7</text>
    </svg>
  );
}

const BANNER_ILLUSTRATIONS = {
  quadratic: QuadraticIllustration,
  linear: LinearIllustration,
  sets: SetTheoryIllustration,
};

export default function MathematicalTools() {
  const { user } = useAuth();
  const [saves, setSaves] = useState([]);
  const [savesLoading, setSavesLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!user) {
      setSavesLoading(false);
      return;
    }
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      axios.get(`${API}/api/quadratic-saves`, { headers })
        .then((res) => res.data.saves.map((s) => ({ ...s, type: 'quadratic' })))
        .catch((err) => { console.error('Failed to load quadratic saves:', err); return []; }),
      axios.get(`${API}/api/linear-saves`, { headers })
        .then((res) => res.data.saves.map((s) => ({ ...s, type: 'linear' })))
        .catch((err) => { console.error('Failed to load linear saves:', err); return []; }),
    ])
      .then(([quadraticSaves, linearSaves]) => {
        const combined = [...quadraticSaves, ...linearSaves].sort(
          (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
        );
        setSaves(combined);
      })
      .finally(() => setSavesLoading(false));
  }, [user]);

  const handleDeleteSave = async (id, type) => {
    setDeletingId(id);
    const token = localStorage.getItem('token');
    const endpoint = type === 'linear' ? 'linear-saves' : 'quadratic-saves';
    try {
      await axios.delete(`${API}/api/${endpoint}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSaves((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error('Failed to delete save:', err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="nf">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap');
        .nf { background:#f7f8fc; min-height:100vh; color:#171a33; font-family:'Figtree',sans-serif; }
        .nf-wrap { max-width:1120px; margin:0 auto; padding:32px 20px 56px; }
        .nf h1, .nf h2, .nf h3 { font-family:'Bricolage Grotesque',sans-serif; margin:0; }
        .nf h1 { font-size:clamp(30px,4vw,44px); line-height:1.1; }
        .nf h2 { font-size:25px; display:flex; align-items:center; gap:10px; margin:40px 0 18px; }
        .nf h3 { font-size:19px; }
        .nf p { margin:0; line-height:1.55; color:#575c78; }
        .nf-badge { display:inline-flex; align-items:center; gap:8px; background:#fdf3e2; color:#202973; font-weight:700; border-radius:999px; padding:7px 16px; margin-bottom:16px; }
        .nf-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr)); gap:22px; }
        .nf-card { background:#fff; border:1px solid #e6e8f2; border-radius:20px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); transition:transform .2s; }
        .nf-card:hover { transform:translateY(-6px); }
        .nf-art { height:130px; background:#202973; display:flex; align-items:center; justify-content:center; }
        .nf-body { padding:20px; display:flex; flex-direction:column; gap:14px; flex:1; }
        .nf-body p { flex:1; }
        .nf-tag { align-self:flex-start; background:#fdf3e2; color:#202973; font-size:12px; font-weight:700; border-radius:999px; padding:4px 12px; }
        .nf-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; font:700 15px 'Figtree',sans-serif; border:2px solid #202973; background:#202973; color:#fff; border-radius:12px; padding:11px 20px; cursor:pointer; text-decoration:none; box-shadow:0 5px 0 #11173f; }
        .nf-btn:hover { color:#fff; }
        .nf-btn.ghost { background:#fff; color:#202973; box-shadow:0 5px 0 #202973; }
        .nf-btn:active { transform:translateY(5px); box-shadow:none; }
        .nf-btn:focus-visible { outline:3px solid #ed772f; outline-offset:3px; }
        .nf-btn:disabled { opacity:.55; cursor:default; }
        .nf-row { display:flex; gap:12px; }
        .nf-next { background:#202973; border-radius:24px; padding:36px 28px; margin-top:40px; text-align:center; }
        .nf-next h3, .nf-next p { color:#fff; }
        .nf-next h3 { font-size:28px; }
        .nf-next p { margin:14px auto 0; max-width:640px; font-size:20px; font-weight:600; }
        .nf-soon { display:inline-block; margin-top:20px; background:#ed772f; color:#171a33; font-weight:700; border-radius:12px; padding:11px 22px; box-shadow:0 5px 0 #a94d12; animation:nf-bounce 2s ease-in-out infinite; }
        @keyframes nf-bounce { 0%,60%,100% { transform:translateY(0); } 70% { transform:translateY(-10px); } 80% { transform:translateY(0); } 90% { transform:translateY(-5px); } }
        .nf-hero { background:#202973; border-radius:18px; padding:22px 26px; display:flex; align-items:center; gap:18px; }
        .nf-icon { width:52px; height:52px; flex-shrink:0; border-radius:14px; background:#ed772f; color:#fff; display:flex; align-items:center; justify-content:center; }
        .nf .nf-hero h1 { color:#fff; font-size:28px; }
        .nf-hero p { color:#dfe2ef; font-size:15px; }
        @media (prefers-reduced-motion:reduce) { .nf * { transition:none !important; animation:none !important; } }
      `}</style>

      <div className="nf-wrap">
        <div className="nf-hero">
        <div className="nf-icon"><AutoGraphIcon style={{ fontSize: 28 }} /></div>
        <div>
        <h1>Mathematical Tools</h1>
        <p style={{ marginTop: 4 }}>Master WAEC and NECO maths with interactive graphs, step-by-step solutions and AI tutoring.</p>
          </div>
        </div>

        {user && !savesLoading && saves.length > 0 && (
          <>
            <h2>My saved work</h2>
            <div className="nf-grid">
              {saves.map((save) => (
                <div className="nf-card" key={`${save.type}-${save.id}`}>
                  <div className="nf-body">
                    <span className="nf-tag">{save.type === 'linear' ? 'Linear' : 'Quadratic'}</span>
                    <h3>{save.title}</h3>
                    <p>Step {save.step} of {save.type === 'linear' ? 8 : 9} · {new Date(save.updated_at).toLocaleDateString()}</p>
                    <div className="nf-row">
                      <Link className="nf-btn" style={{ flex: 1 }} to={`/math-tools/${save.type === 'linear' ? 'linear-explorer' : 'quadratic-explorer'}?save=${save.id}`}>Continue</Link>
                      <button className="nf-btn ghost" disabled={deletingId === save.id} onClick={() => handleDeleteSave(save.id, save.type)}>
                        {deletingId === save.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <h2>Tools</h2>
        <div className="nf-grid">
          {TOOLS.map((tool) => {
            const Illustration = BANNER_ILLUSTRATIONS[tool.banner];
            return (
              <div className="nf-card" key={tool.id}>
                <div className="nf-art" style={tool.available ? undefined : { background: '#e6e8f2' }}>
                  {Illustration ? <Illustration /> : tool.icon}
                </div>
                <div className="nf-body">
                  <span className="nf-tag">{!tool.available ? 'Coming soon' : tool.popular ? 'Free · Most popular' : 'Free'}</span>
                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                  {tool.available ? (
                    <Link className="nf-btn" to={user ? tool.path : '/register'}>
                      {user ? 'Open tool' : 'Register to use'}<ArrowForwardIcon fontSize="small" />
                    </Link>
                  ) : (
                    <button className="nf-btn ghost" disabled>Coming soon</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="nf-next">
          <h3>Nairafame Premium</h3>
          <p>Unlock Auto-Graph Mode, AI Tutor and step-by-step solutions for all tools.</p>
          <span className="nf-soon">Coming soon</span>
        </div>
      </div>
    </div>
  );
}
