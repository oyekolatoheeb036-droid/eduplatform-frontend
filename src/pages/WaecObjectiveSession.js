import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Container, Typography, Box, Paper, Chip, CircularProgress, Alert, Button, LinearProgress,
} from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const CREAM = '#FDF3E2';
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const BODY = "'Inter', sans-serif";

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

export default function WaecObjectiveSession() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const isJamb = useLocation().pathname.startsWith('/jamb');
  const base = isJamb ? '/jamb' : '/waec/objective';
  const backLabel = isJamb ? 'Back to JAMB Practice' : 'Back to objective questions';
  const [progress, setProgress] = useState(null);
  const [q, setQ] = useState(null);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadQuestion = useCallback(async (qid) => {
    const res = await axios.get(`${API}/api/waec/objective/questions/${qid}`, {
      headers: authHeader(),
    });
    setQ(res.data);
    setPicked(null);
    setResult(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const res = await axios.get(`${API}/api/waec/objective/sessions/${sessionId}`, {
          headers: authHeader(),
        });
        if (cancelled) return;
        if (res.data.status === 'finished' || !res.data.current_question_id) {
          navigate(`${base}/results/${sessionId}`, { replace: true });
          return;
        }
        setProgress(res.data);
        await loadQuestion(res.data.current_question_id);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.error || 'Could not load this practice session.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, [sessionId, navigate, loadQuestion, base]);

  const choose = async (letter) => {
    if (result || busy) return;
    setPicked(letter);
    setBusy(true);
    setError('');
    try {
      // Send the option's text, not its letter, so shuffled options still work later
      const res = await axios.post(
        `${API}/api/waec/objective/sessions/${sessionId}/answer`,
        { question_id: q.id, chosen_text: q.options[letter] },
        { headers: authHeader() }
      );
      setResult(res.data);
      setProgress(res.data.progress);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not check your answer. Try again.');
      setPicked(null);
    } finally {
      setBusy(false);
    }
  };

  const goNext = async () => {
    if (result.finished || !result.next_question_id) {
      navigate(`${base}/results/${sessionId}`);
      return;
    }
    setBusy(true);
    try {
      await loadQuestion(result.next_question_id);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load the next question.');
    } finally {
      setBusy(false);
    }
  };

  const endPractice = async () => {
    if (!window.confirm('End practice now? Questions you have not answered will count as skipped.')) return;
    try {
      await axios.post(`${API}/api/waec/objective/sessions/${sessionId}/finish`, {}, { headers: authHeader() });
      navigate(`${base}/results/${sessionId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not end the session.');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!q || !progress) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Button onClick={() => navigate(base)}>{backLabel}</Button>
      </Container>
    );
  }

  const position = progress.question_ids.indexOf(q.id) + 1;
  const optionStyle = (letter) => {
    const base = {
      justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none',
      py: 1.5, mb: 1.5, fontFamily: BODY, color: 'text.primary', borderColor: '#C9CCE0',
    };
    if (!result) return base;
    const isCorrect = q.options[letter] === result.correct_text;
    if (isCorrect) return { ...base, borderColor: 'success.main', bgcolor: '#E8F5E9' };
    if (picked === letter) return { ...base, borderColor: 'error.main', bgcolor: '#FDECEA' };
    return { ...base, color: 'text.secondary' };
  };

  return (
    <Container maxWidth="md" sx={{ py: 4, fontFamily: BODY }}>
      <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: CREAM, borderColor: ORANGE }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY }}>
            Question {position} of {progress.total}
          </Typography>
          <Typography sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY }}>
            Score {progress.score}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={(progress.answered / progress.total) * 100}
          sx={{ height: 8, borderRadius: 4, bgcolor: '#F6DDBA', '& .MuiLinearProgress-bar': { bgcolor: ORANGE } }}
        />
      </Paper>

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        {q.topic && <Chip size="small" label={q.topic} sx={{ bgcolor: NAVY, color: '#fff' }} />}
        <Chip size="small" variant="outlined" label={q.board === 'JAMB' ? `JAMB ${q.year}, Q${q.number}` : `${q.year} ${q.paper}, Q${q.number}`} />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 2 }}>
        <Typography sx={{ fontSize: '1.1rem', mb: 2, fontFamily: BODY }}>
          <MathText>{q.stem}</MathText>
        </Typography>
        {q.diagram_url && (
          <Box sx={{ mb: 2 }}>
            <img src={q.diagram_url} alt="Diagram for this question" style={{ maxWidth: '100%' }} />
          </Box>
        )}
        {Object.keys(q.options).map((letter) => (
          <Button
            key={letter}
            fullWidth
            variant="outlined"
            disabled={!!result || busy}
            onClick={() => choose(letter)}
            sx={{ ...optionStyle(letter), '&.Mui-disabled': { opacity: 1, ...optionStyle(letter) } }}
          >
            <Box component="span" sx={{ fontWeight: 700, mr: 2, minWidth: 20, color: NAVY }}>{letter}.</Box>
            <MathText>{q.options[letter]}</MathText>
          </Button>
        ))}
      </Paper>

      {result && (
        <Box sx={{ mb: 3 }}>
          <Alert severity={result.is_correct ? 'success' : 'error'} sx={{ mb: 2 }}>
            {result.is_correct ? 'Correct! Well done.' : 'Not quite. The correct answer is highlighted in green.'}
          </Alert>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY, fontSize: '1.2rem', mb: 1 }}>
              Worked solution
            </Typography>
            {result.explanation && (
              <Typography sx={{ mb: 2, fontStyle: 'italic' }}>
                <MathText>{result.explanation}</MathText>
              </Typography>
            )}
            {result.solution_steps.map((s, i) =>
              s.title === 'Watch out' ? (
                <Alert key={i} severity="warning" sx={{ mt: 1.5 }}>
                  <strong>Watch out: </strong>
                  <MathText>{s.text}</MathText>
                </Alert>
              ) : (
                <Box key={i} sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                    Step {i + 1}: <MathText>{s.title}</MathText>
                  </Typography>
                  <Typography>
                    <MathText>{s.text}</MathText>
                  </Typography>
                </Box>
              )
            )}
          </Paper>
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Button color="inherit" onClick={endPractice} sx={{ textTransform: 'none' }}>
          End practice
        </Button>
        {result && (
          <Button
            variant="contained"
            disabled={busy}
            onClick={goNext}
            sx={{ bgcolor: ORANGE, '&:hover': { bgcolor: '#D96620' }, textTransform: 'none', fontWeight: 600 }}
          >
            {result.finished || !result.next_question_id ? 'See my results' : 'Next question'}
          </Button>
        )}
      </Box>
    </Container>
  );
}
