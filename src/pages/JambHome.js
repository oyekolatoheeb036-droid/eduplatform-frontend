import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Card, CardContent, Button, Alert, CircularProgress } from '@mui/material';
import { API } from '../config';

const NAVY = '#202973';
const ORANGE = '#ED772F';
const HEAD = "'Space Grotesk', 'Inter', sans-serif";
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

export default function JambHome() {
  const navigate = useNavigate();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API}/api/waec/objective/exams?board=JAMB`, auth())
      .then((r) => setPapers(r.data))
      .catch((e) => setError(e.response?.data?.error || 'Could not load JAMB papers.'))
      .finally(() => setLoading(false));
  }, []);

  const start = async (examId) => {
    setBusy(examId);
    setError('');
    try {
      const active = await axios.get(`${API}/api/waec/objective/sessions/active?exam_id=${examId}`, auth());
      let session = active.data.session;
      if (!session) {
        session = (await axios.post(`${API}/api/waec/objective/sessions`, { exam_id: examId }, auth())).data;
      }
      navigate(`/jamb/practice/${session.session_id}`);
    } catch (e) {
      setError(e.response?.data?.error || 'Could not start practice.');
      setBusy(null);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ background: NAVY, color: '#fff', borderRadius: 4, p: 4, mb: 3 }}>
        <Typography variant="h4" sx={{ fontFamily: HEAD, fontWeight: 700 }}>JAMB Past Questions</Typography>
        <Typography>Mathematics: pick a year and practise with worked solutions.</Typography>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && <CircularProgress />}
      {!loading && !error && papers.length === 0 && <Alert severity="info">No JAMB papers yet.</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
        {papers.map((p) => (
          <Card key={p.id} sx={{ border: `2px solid ${ORANGE}`, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h4" sx={{ fontFamily: HEAD, fontWeight: 700, color: NAVY }}>{p.year}</Typography>
              <Typography sx={{ mb: 2 }}>{p.subject}: {p.question_count} question{p.question_count === 1 ? '' : 's'}</Typography>
              <Button variant="contained" disabled={busy !== null} onClick={() => start(p.id)} sx={{ bgcolor: ORANGE }}>
                {busy === p.id ? 'Opening…' : 'Start practice'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Container>
  );
}
