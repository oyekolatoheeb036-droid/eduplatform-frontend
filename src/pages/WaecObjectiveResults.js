import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Container, Typography, Box, Paper, CircularProgress, Alert, Button, LinearProgress,
  List, ListItemButton, ListItemText,
} from '@mui/material';
import { API } from '../config';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const CREAM = '#FDF3E2';
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const BODY = "'Inter', sans-serif";

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem('token')}` };
}

function message(pct) {
  if (pct >= 70) return 'Excellent work! You are well prepared on these questions.';
  if (pct >= 50) return 'Good effort. Review the topics below and try again.';
  return 'Keep going. Study the worked solutions for the questions you missed.';
}

export default function WaecObjectiveResults() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const isJamb = useLocation().pathname.startsWith('/jamb');
  const base = isJamb ? '/jamb' : '/waec/objective';
  const backLabel = isJamb ? 'Back to JAMB Practice' : 'Back to objective questions';
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/waec/objective/sessions/${sessionId}/results`, {
          headers: authHeader(),
        });
        setR(res.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load your results.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sessionId]);

  const start = async (body) => {
    setStarting(true);
    setError('');
    try {
      const res = await axios.post(`${API}/api/waec/objective/sessions`, body, { headers: authHeader() });
      navigate(`${base}/practice/${res.data.session_id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start a new session.');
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

  if (!r) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Link to={base}>{backLabel}</Link>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4, fontFamily: BODY }}>
      <Typography variant="h4" sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY, mb: 2 }}>
        Your results
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: CREAM, borderColor: ORANGE, textAlign: 'center' }}>
        <Typography sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY, fontSize: '3rem', lineHeight: 1.1 }}>
          {r.correct} / {r.total}
        </Typography>
        <Typography sx={{ fontFamily: HEAD, fontWeight: 600, color: ORANGE, fontSize: '1.5rem', mb: 1 }}>
          {r.percentage}%
        </Typography>
        <Typography>{message(r.percentage)}</Typography>
        {r.skipped > 0 && (
          <Typography sx={{ color: 'text.secondary', mt: 1 }}>
            {r.skipped} question{r.skipped === 1 ? '' : 's'} skipped
          </Typography>
        )}
      </Paper>

      <Typography sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY, fontSize: '1.2rem', mb: 1 }}>
        By topic (weakest first)
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        {r.by_topic.map((t) => (
          <Box key={t.topic} sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography>{t.topic}</Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                {t.correct}/{t.total} &middot; {t.percentage}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={t.percentage}
              sx={{
                height: 8, borderRadius: 4, bgcolor: '#E6E7F0',
                '& .MuiLinearProgress-bar': { bgcolor: t.percentage >= 70 ? '#2E7D32' : ORANGE },
              }}
            />
          </Box>
        ))}
      </Paper>

      {r.wrong.length > 0 && (
        <>
          <Typography sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY, fontSize: '1.2rem', mb: 1 }}>
            Questions to revise
          </Typography>
          <Paper variant="outlined" sx={{ mb: 3 }}>
            <List disablePadding>
              {r.wrong.map((w) => (
                <ListItemButton key={w.question_id} component={Link} to={`${base}/question/${w.question_id}`}>
                  <ListItemText primary={`Question ${w.number}`} secondary={w.topic || ''} />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        </>
      )}

      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        {r.wrong.length > 0 && (
          <Button
            variant="contained"
            disabled={starting}
            onClick={() => start({ retry_wrong_from: Number(sessionId) })}
            sx={{ bgcolor: ORANGE, '&:hover': { bgcolor: '#D96620' }, textTransform: 'none', fontWeight: 600 }}
          >
            Practise the {r.wrong.length} I got wrong
          </Button>
        )}
        <Button
          variant="outlined"
          disabled={starting || !r.exam_id}
          onClick={() => start({ exam_id: r.exam_id })}
          sx={{ textTransform: 'none', color: NAVY, borderColor: NAVY }}
        >
          Practise the whole paper again
        </Button>
        <Button onClick={() => navigate(base)} sx={{ textTransform: 'none', color: NAVY }}>
          {backLabel}
        </Button>
      </Box>
    </Container>
  );
}
