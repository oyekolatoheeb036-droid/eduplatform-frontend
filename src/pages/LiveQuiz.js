import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import BoltIcon from '@mui/icons-material/Bolt';
import SendIcon from '@mui/icons-material/Send';
import TimerIcon from '@mui/icons-material/Timer';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import CheckIcon from '@mui/icons-material/Check';
import ReplayIcon from '@mui/icons-material/Replay';
import { useAuth } from '../AuthContext';
import MathText from '../components/MathText';

const API_URL = process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com';
const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
const TIMER_OPTIONS = [15, 30, 45, 60];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap');
.nf { background:#f7f8fc; min-height:100vh; color:#171a33; font-family:'Figtree',sans-serif; }
.nf-wrap { max-width:1120px; margin:0 auto; padding:32px 20px 56px; }
.nf h1, .nf h2, .nf h3, .nf .nf-num { font-family:'Bricolage Grotesque',sans-serif; margin:0; }
.nf h1 { font-size:clamp(30px,4vw,44px); line-height:1.1; }
.nf h2 { font-size:25px; }
.nf h3 { font-size:19px; }
.nf-panel h3:not(:first-child) { margin-top:16px; }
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
.nf-narrow { max-width:720px; }
.nf-panel { background:#fff; border:1px solid #e6e8f2; border-radius:20px; box-shadow:0 6px 0 #dadded, 0 14px 28px rgba(32,41,115,.10); padding:26px; margin-top:28px; display:flex; flex-direction:column; gap:22px; }
.nf-choices { display:flex; flex-wrap:wrap; gap:18px 14px; }
.nf-btn.ghost.on { background:#ed772f; border-color:#ed772f; color:#171a33; box-shadow:0 5px 0 #a94d12; }
.nf-btn:disabled { opacity:.55; animation:none; cursor:default; }
.nf-btn.answer { justify-content:flex-start; text-align:left; padding:16px 18px; font-size:17px; }
.nf-btn.answer.on, .nf-btn.answer.right, .nf-btn.answer.wrong { opacity:1; }
.nf-btn.answer.right { background:#1b6b2a; border-color:#1b6b2a; color:#fff; box-shadow:0 5px 0 #0e3d17; }
.nf-btn.answer.wrong { background:#c62828; border-color:#c62828; color:#fff; box-shadow:0 5px 0 #7f1414; }
.nf-input { font:400 16px 'Figtree',sans-serif; padding:13px; border:2px solid #dfe2ef; border-radius:12px; }
.nf-input:focus { outline:0; border-color:#ed772f; }
.nf-score { display:flex; justify-content:space-between; align-items:center; text-align:center; gap:12px; }
.nf-score .nf-num { display:block; margin:0; font-size:38px; }
.nf-bar { height:12px; border-radius:8px; background:#e6e8f2; overflow:hidden; }
.nf-bar div { height:100%; background:#ed772f; transition:width 1s linear; }
.nf-error { color:#b3261e !important; font-weight:700; }
`;

function Score({ mine, theirs, middle }) {
  return (
    <div className="nf-score">
      <div><span className="nf-num">{mine}</span>You</div>
      <b>{middle}</b>
      <div><span className="nf-num">{theirs}</span>Opponent</div>
    </div>
  );
}

function LiveQuiz() {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const startRef = useRef(null);
  const intervalRef = useRef(null);
  const answeredRef = useRef(false);

  const [topics, setTopics] = useState([]);
  const [topic, setTopic] = useState(null);
  const [email, setEmail] = useState('');
  const [seconds, setSeconds] = useState(30);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState([]);

  const [screen, setScreen] = useState('setup');
  const [duel, setDuel] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [locked, setLocked] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const [failed, setFailed] = useState(null); // an answer that did not send
  const [finished, setFinished] = useState(false);
  const [myScore, setMyScore] = useState(0);
  const [theirScore, setTheirScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [result, setResult] = useState(null);

  const fetchPending = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/duels/pending`, auth());
      setPending(res.data.pending);
    } catch (err) {
      // The pending list just stays empty
    }
  }, []);

  useEffect(() => {
    if (user) fetchPending();
  }, [user, fetchPending]);

  useEffect(() => {
    const socket = io(API_URL);
    socketRef.current = socket;
    if (user) socket.emit('duel:register', { userId: user.id });
    socket.on('duel:invite', () => fetchPending());
    return () => socket.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const loadDuel = useCallback(async (duelId) => {
    const res = await axios.get(`${API_URL}/api/duels/${duelId}`, auth());
    setDuel(res.data.duel);
    setQuestions(res.data.questions);
    return res.data;
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/api/duels/topics`, auth())
      .then(res => setTopics(res.data.topics))
      .catch(() => setError('Could not load topics. Please refresh the page.'));
  }, []);

  const startQuestion = (i, secs) => {
    answeredRef.current = false;
    setIndex(i);
    setPicked(null);
    setLocked(false);
    setVerdict(null);
    setFailed(null);
    setFinished(false);
    setError(null);
    startRef.current = Date.now();
    setTimeLeft(secs);
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const challenge = async () => {
    setError(null);
    if (!topic) return setError('Pick a topic first.');
    if (!email.trim()) return setError("Enter your opponent's email.");
    setCreating(true);
    try {
      const res = await axios.post(`${API_URL}/api/duels/challenge`, {
        opponentEmail: email.trim(),
        topic,
        timePerQuestionSeconds: seconds,
        numQuestions: Math.min(10, (topics.find(t => t.topic === topic) || {}).question_count || 10),
      }, auth());
      setDuel(res.data.duel);
      socketRef.current.emit('duel:join', { duelId: res.data.duel.id });
      setScreen('waiting');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send the challenge.');
    } finally {
      setCreating(false);
    }
  };

  const accept = async (duelId) => {
    try {
      await axios.post(`${API_URL}/api/duels/${duelId}/accept`, {}, auth());
      socketRef.current.emit('duel:join', { duelId });
      const data = await loadDuel(duelId);
      startQuestion(0, data.duel.time_per_question_seconds);
      setScreen('active');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not accept the duel.');
    }
  };

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const onStart = async (payload) => {
      await loadDuel(payload.duelId);
      startQuestion(0, payload.timePerQuestionSeconds);
      setScreen('active');
    };
    const onScore = (payload) => {
      if (!user) return;
      if (payload.userId === user.id) setMyScore(payload.newScore);
      else setTheirScore(payload.newScore);
    };
    const onEnd = (payload) => {
      clearInterval(intervalRef.current);
      setResult(payload);
      setScreen('result');
    };

    socket.on('duel:start', onStart);
    socket.on('duel:score_update', onScore);
    socket.on('duel:end', onEnd);
    return () => {
      socket.off('duel:start', onStart);
      socket.off('duel:score_update', onScore);
      socket.off('duel:end', onEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loadDuel]);

  const send = async (answer) => {
    setFailed(null);
    setError(null);
    try {
      const res = await axios.post(`${API_URL}/api/duels/${duel.id}/answer`, answer, auth());
      setVerdict(res.data.isCorrect ? 'right' : 'wrong');
      setMyScore(res.data.newScore);
      setTimeout(() => {
        if (index + 1 < questions.length) startQuestion(index + 1, duel.time_per_question_seconds);
        else setFinished(true);
      }, 1200);
    } catch (err) {
      setFailed(answer);
      setError(err.response?.data?.error || 'Could not send your answer.');
    }
  };

  const choose = (letter) => {
    if (answeredRef.current || !questions[index]) return;
    answeredRef.current = true; // one answer per question
    setLocked(true);
    setPicked(letter);
    clearInterval(intervalRef.current);
    send({ questionId: questions[index].id, selectedAnswer: letter, timeTakenMs: Date.now() - startRef.current });
  };

  useEffect(() => {
    if (screen === 'active' && timeLeft === 0) choose(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const reset = () => {
    setScreen('setup');
    setDuel(null);
    setQuestions([]);
    setResult(null);
    setError(null);
    setMyScore(0);
    setTheirScore(0);
  };

  if (!user) {
    return (
      <div className="nf">
        <style>{css}</style>
        <div className="nf-wrap"><p>You need to be logged in to play a Live Quiz duel.</p></div>
      </div>
    );
  }

  const q = questions[index];
  const isChallenger = duel && duel.challenger_id === user.id;
  const won = result && result.winnerId === user.id;

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap nf-narrow">
        <div className="nf-badge"><BoltIcon fontSize="small" />Live Quiz</div>

        {screen === 'setup' && (
          <>
            <h1>Challenge a friend</h1>
            <p style={{ marginTop: 12 }}>Pick a topic, set your timer and duel it out live.</p>

            {pending.map(c => (
              <div className="nf-panel" key={c.id}>
                <p><b>{c.challenger_name}</b> challenged you to a <b>{c.topic}</b> duel ({c.time_per_question_seconds} seconds per question).</p>
                <button className="nf-btn orange" onClick={() => accept(c.id)}><CheckIcon fontSize="small" />Accept challenge</button>
              </div>
            ))}

            <div className="nf-panel">
              <h3>1. Choose a topic</h3>
              <div className="nf-choices">
                {topics.map(t => (
                  <button key={t.topic} className={topic === t.topic ? 'nf-btn ghost on' : 'nf-btn ghost'} aria-pressed={topic === t.topic}
                    disabled={t.topic !== 'Mixed' && t.question_count < 5} onClick={() => setTopic(t.topic)}>
                    {t.topic === 'Mixed' ? 'Mixed (all topics)' : t.topic} ({t.question_count})
                  </button>
                ))}
              </div>
              <h3>2. Time per question</h3>
              <div className="nf-choices">
                {TIMER_OPTIONS.map(s => (
                  <button key={s} className={seconds === s ? 'nf-btn ghost on' : 'nf-btn ghost'} aria-pressed={seconds === s} onClick={() => setSeconds(s)}>
                    <TimerIcon fontSize="small" />{s}s
                  </button>
                ))}
              </div>
              <h3>3. Your opponent's email</h3>
              <input className="nf-input" type="email" aria-label="Opponent's email" placeholder="e.g. chidinma@example.com" value={email} onChange={e => setEmail(e.target.value)} />
              <button className="nf-btn orange" disabled={creating} onClick={challenge}>
                <SendIcon fontSize="small" />{creating ? 'Sending...' : 'Send challenge'}
              </button>
              {error && <p className="nf-error" role="alert">{error}</p>}
            </div>
          </>
        )}

        {screen === 'waiting' && (
          <div className="nf-panel">
            <h2><TimerIcon />Waiting for your opponent</h2>
            <p>You challenged <b>{email}</b> to a {topic} duel ({seconds} seconds per question). It starts when they accept.</p>
          </div>
        )}

        {screen === 'active' && q && (
          <div className="nf-panel">
            <Score mine={myScore} theirs={theirScore} middle={`Question ${index + 1} of ${questions.length}`} />
            {finished ? (
              <p role="status">You have finished. Waiting for your opponent to finish.</p>
            ) : (
              <>
                <div className="nf-bar"><div style={{ width: `${duel ? (timeLeft / duel.time_per_question_seconds) * 100 : 100}%` }} /></div>
                <b>{timeLeft === 0 ? 'Time is up' : `${timeLeft} seconds left`}</b>
                <h3><MathText>{q.question_text}</MathText></h3>
                {q.diagram_url && <img src={q.diagram_url} alt="Diagram for this question" style={{ maxWidth: '100%', maxHeight: 260, objectFit: 'contain' }} />}
                {['A', 'B', 'C', 'D'].map(letter => (
                  <button key={letter} disabled={locked} onClick={() => choose(letter)}
                    className={`nf-btn ghost answer ${picked === letter ? verdict || 'on' : ''}`}>
                    <b>{letter}.</b><MathText>{q[`option_${letter.toLowerCase()}`]}</MathText>
                  </button>
                ))}
                {error && <p className="nf-error" role="alert">{error}</p>}
                {failed && <button className="nf-btn" onClick={() => send(failed)}><ReplayIcon fontSize="small" />Try again</button>}
              </>
            )}
          </div>
        )}

        {screen === 'result' && result && (
          <div className="nf-panel" style={{ textAlign: 'center', alignItems: 'stretch' }}>
            <EmojiEventsIcon style={{ fontSize: 72, color: won ? '#ed772f' : '#202973', alignSelf: 'center' }} />
            <h1>{won ? 'You won!' : result.winnerId === null ? "It's a tie!" : 'Better luck next time'}</h1>
            <Score mine={isChallenger ? result.challengerScore : result.opponentScore}
              theirs={isChallenger ? result.opponentScore : result.challengerScore} middle="Final score" />
            <button className="nf-btn orange" onClick={reset}><ReplayIcon fontSize="small" />Duel again</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default LiveQuiz;