import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API } from '../config';
import MathText from './MathText';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const CREAM = '#FDF3E2';

const CSS = `
.ws-box{margin:0 0 34px;font-family:'Inter',sans-serif}
.ws-label{display:block;font-family:'Space Grotesk','Inter',sans-serif;font-weight:700;color:${NAVY};font-size:1.05rem;margin-bottom:8px}
.ws-row{position:relative}
.ws-input{width:100%;box-sizing:border-box;resize:none;overflow-y:auto;max-height:200px;font-family:inherit;font-size:1rem;line-height:1.45;color:${NAVY};
  background:#fff;border:2px solid ${NAVY};border-radius:14px;padding:13px 46px 13px 16px;outline:none;
  box-shadow:0 5px 0 rgba(32,41,115,.18)}
.ws-input:focus{border-color:${ORANGE};box-shadow:0 5px 0 rgba(237,119,47,.35)}
.ws-clear{position:absolute;top:10px;right:10px;width:30px;height:30px;border:0;border-radius:50%;cursor:pointer;
  background:${CREAM};color:${NAVY};font-weight:700;font-size:.95rem}
.ws-clear:hover{background:${ORANGE};color:#fff}
.ws-hint{margin:12px 2px 0;color:#555b73;font-size:.92rem;line-height:1.5}
.ws-err{color:#b3261e}
.ws-head{margin:16px 2px 8px;font-weight:700;color:${NAVY};font-size:.95rem}
.ws-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.ws-item{width:100%;text-align:left;cursor:pointer;font-family:inherit;background:linear-gradient(150deg,#fff8ec,${CREAM});
  border:2px solid ${ORANGE};border-radius:14px;padding:12px 14px;box-shadow:0 4px 0 #e9b283;transition:transform .1s,box-shadow .1s}
.ws-item:hover{transform:translateY(-2px);box-shadow:0 6px 0 #e9b283}
.ws-item:active{transform:translateY(2px);box-shadow:0 1px 0 #e9b283}
.ws-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;color:${NAVY};font-size:.9rem;margin-bottom:6px}
.ws-tag{background:${NAVY};color:#fff;font-size:.66rem;letter-spacing:.1em;font-weight:700;padding:3px 9px;border-radius:999px}
.ws-topic{background:rgba(32,41,115,.08);padding:2px 9px;border-radius:999px;font-size:.8rem;font-weight:600}
.ws-best{background:${ORANGE};color:#fff;padding:2px 9px;border-radius:999px;font-size:.78rem;font-weight:700}
.ws-prev{color:#3b4162;line-height:1.6;font-size:.95rem;max-height:7em;overflow:hidden}
.ws-prev .katex{font-size:1.05em}
`;

export default function WaecSearch() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [state, setState] = useState({ loading: false, error: '', mode: '', results: null });
  const timer = useRef(null);
  const seq = useRef(0);
  const areaRef = useRef(null);

  // Grow the box to fit what was typed or pasted (up to about 8 lines)
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight + (el.offsetHeight - el.clientHeight), 200) + 'px';
  }, [text]);

  useEffect(() => {
    const q = text.trim().slice(0, 800);
    clearTimeout(timer.current);
    if (q.length < 2) {
      setState({ loading: false, error: '', mode: '', results: null });
      return undefined;
    }
    timer.current = setTimeout(async () => {
      const id = ++seq.current;
      setState((s) => ({ ...s, loading: true, error: '' }));
      try {
        const res = await axios.get(`${API}/api/waec/search`, {
          params: { q },
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        if (id !== seq.current) return;
        setState({ loading: false, error: '', mode: res.data.mode, results: res.data.results });
      } catch (err) {
        if (id !== seq.current) return;
        setState({
          loading: false,
          error: err.response?.data?.error || 'Search failed. Please try again.',
          mode: '',
          results: null,
        });
      }
    }, 450);
    return () => clearTimeout(timer.current);
  }, [text]);

  const open = (r) =>
    navigate(r.kind === 'objective' ? `/waec/objective/question/${r.question_id}` : `/waec/question/${r.question_id}`);

  const { loading, error, mode, results } = state;
  const strongFirst = mode === 'paste' && results && results[0] && results[0].strong;

  return (
    <div className="ws-box">
      <style>{CSS}</style>
      <label className="ws-label" htmlFor="ws-input">Find a question</label>
      <div className="ws-row">
        <textarea
          id="ws-input"
          className="ws-input"
          ref={areaRef}
          rows={1}
          placeholder="Type a topic (e.g. indices, probability 2023), or paste a whole question here"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {text && (
          <button className="ws-clear" onClick={() => setText('')} aria-label="Clear search">
            ✕
          </button>
        )}
      </div>

      {loading && <div className="ws-hint">Searching…</div>}
      {error && <div className="ws-hint ws-err">{error}</div>}

      {!loading && results && results.length === 0 && (
        <div className="ws-hint">
          No matching question found. Check the spelling, try fewer words, or paste more of the question.
        </div>
      )}

      {results && results.length > 0 && (
        <>
          <div className="ws-head">
            {mode === 'paste'
              ? strongFirst
                ? 'Found this question'
                : 'Closest matches'
              : `${results.length} question${results.length === 1 ? '' : 's'} found`}
          </div>
          <ul className="ws-list">
            {results.map((r) => (
              <li key={`${r.kind}-${r.question_id}`}>
                <button className="ws-item" onClick={() => open(r)}>
                  <div className="ws-meta">
                    <span className="ws-tag">{r.kind === 'objective' ? 'OBJECTIVE' : 'THEORY'}</span>
                    <b>{r.year}</b>
                    <span>Question {r.number}</span>
                    {r.topic && <span className="ws-topic">{r.topic}</span>}
                    {r.strong && <span className="ws-best">Best match</span>}
                  </div>
                  <div className="ws-prev">{r.text ? <MathText>{r.text}</MathText> : r.preview}</div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
