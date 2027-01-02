import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Container, Typography, Box, Paper, Chip, CircularProgress, Alert, Button,
} from '@mui/material';
import { API } from '../config';
import MathText from '../components/MathText';
import { Link, useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

export default function WaecObjectiveQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isJamb = useLocation().pathname.startsWith('/jamb');
  const base = isJamb ? '/jamb' : '/waec/objective';
  const [searchParams] = useSearchParams();
const topic = searchParams.get('topic');
  const [q, setQ] = useState(null);
  const [siblings, setSiblings] = useState([]);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setQ(null);
    setPicked(null);
    setResult(null);
    setError('');
    setLoading(true);
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/waec/objective/questions/${id}`, {
          headers: authHeader(),
        });
        if (cancelled) return;
        setQ(res.data);
        const list = await axios.get(
          `${API}/api/waec/objective/exams/${res.data.exam_id}/questions`,
          { headers: authHeader() }
        );
        if (!cancelled) setSiblings(list.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.error || 'Could not load this question.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const choose = async (letter) => {
    if (result || checking) return;
    setPicked(letter);
    setChecking(true);
    setError('');
    try {
      // Send the option's text, not its letter, so shuffled options still work later
      const res = await axios.post(
        `${API}/api/waec/objective/check`,
        { question_id: q.id, chosen_text: q.options[letter] },
        { headers: authHeader() }
      );
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not check your answer. Try again.');
      setPicked(null);
    } finally {
      setChecking(false);
    }
  };

  const tryAgain = () => {
    setPicked(null);
    setResult(null);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!q) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Link to={base}>{isJamb ? 'Back to JAMB Practice' : 'Back to objective questions'}</Link>
      </Container>
    );
  }

 const inTopic = !!topic && siblings.some((s) => String(s.id) === String(id) && s.topic === topic);
const list = inTopic ? siblings.filter((s) => s.topic === topic) : siblings;
const qs = inTopic ? `?topic=${encodeURIComponent(topic)}` : '';
const idx = list.findIndex((s) => String(s.id) === String(id));
const prev = idx > 0 ? list[idx - 1] : null;
const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
  const optionStyle = (letter) => {
    const base = { justifyContent: 'flex-start', textAlign: 'left', textTransform: 'none', py: 1.5, mb: 1.5 };
    if (!result) return base;
    const isCorrect = q.options[letter] === result.correct_text;
    if (isCorrect) return { ...base, borderColor: 'success.main', bgcolor: '#E8F5E9', color: 'text.primary' };
    if (picked === letter) return { ...base, borderColor: 'error.main', bgcolor: '#FDECEA', color: 'text.primary' };
    return { ...base, color: 'text.secondary' };
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography sx={{ mb: 2 }}>
  <Link to={`${isJamb ? '/jamb' : '/waec'}/objective?subject=${encodeURIComponent(q.subject)}&exam=${q.exam_id}${qs ? `&topic=${encodeURIComponent(topic)}` : ''}`}>
    &larr; {isJamb ? 'Back to JAMB Practice' : inTopic ? `All ${topic} questions` : 'All objective questions'}
  </Link>
</Typography>

      <Typography variant="h5" sx={{ color: '#1E2A78', fontWeight: 600, mb: 1 }}>
        {isJamb ? `JAMB ${q.year} ${q.subject}` : `${q.year} ${q.subject} (${q.paper})`} &middot; Question {q.number}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
  {q.topic && <Chip size="small" label={q.topic} />}
  {q.difficulty && <Chip size="small" variant="outlined" label={LEVELS[q.difficulty]} />}
  {inTopic && idx >= 0 && (
    <Chip size="small" color="primary" label={`${idx + 1} of ${list.length} in this topic`} />
  )}
</Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 2 }}>
        <Typography sx={{ fontSize: '1.1rem', mb: 2 }}>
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
            disabled={!!result || checking}
            onClick={() => choose(letter)}
            sx={{
              ...optionStyle(letter),
              '&.Mui-disabled': { opacity: 1, ...optionStyle(letter) },
            }}
          >
            <Box component="span" sx={{ fontWeight: 700, mr: 2, minWidth: 20 }}>{letter}.</Box>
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
            <Typography variant="h6" sx={{ color: '#1E2A78', mb: 1 }}>Worked solution</Typography>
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

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {prev && (
          <Button variant="outlined" onClick={() => navigate(`${base}/question/${prev.id}${qs}`)}>
            &larr; Question {prev.number}
          </Button>
        )}
        {result && (
          <Button variant="outlined" onClick={tryAgain}>Try again</Button>
        )}
        {next && (
          <Button variant="contained" onClick={() => navigate(`${base}/question/${next.id}${qs}`)}>
            Question {next.number} &rarr;
          </Button>
        )}
      </Box>
    </Container>
  );
}
