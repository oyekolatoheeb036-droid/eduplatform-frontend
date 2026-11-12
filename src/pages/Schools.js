import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, TextField, Typography, useMediaQuery } from '@mui/material';
import { useAuth } from '../AuthContext';
import { API } from '../config';

const ROLE_LABEL = { school_admin: 'School admin', teacher: 'Teacher', student: 'Student' };

function Schools() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [mine, setMine] = useState([]);
  const [all, setAll] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [newName, setNewName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [codes, setCodes] = useState({});
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const isOwner = user?.role === 'admin';

  const fontStyle = { fontFamily: "'Space Grotesk', sans-serif" };
  const bodyFont = { fontFamily: "'Inter', sans-serif" };
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const show = (type, text) => { setMessageType(type); setMessage(text); };
  const errText = (err) => err.response?.data?.error || 'Something went wrong.';

  const loadMine = () => {
    axios.get(`${API}/api/schools/mine`, auth())
      .then(res => setMine(res.data))
      .catch(err => show('error', errText(err)));
  };
  const loadAll = () => {
    axios.get(`${API}/api/schools`, auth())
      .then(res => setAll(res.data))
      .catch(err => show('error', errText(err)));
  };

  useEffect(() => {
    loadMine();
    if (isOwner) loadAll();
    // eslint-disable-next-line
  }, []);

  const handleJoin = async () => {
    try {
      const res = await axios.post(`${API}/api/schools/join`, { join_code: joinCode }, auth());
      show('success', `Joined ${res.data.school.name}!`);
      setJoinCode('');
      loadMine();
    } catch (err) {
      show('error', errText(err));
    }
  };

  const showCode = async (id) => {
    try {
      const res = await axios.get(`${API}/api/schools/${id}/join-code`, auth());
      setCodes(prev => ({ ...prev, [id]: res.data.join_code }));
    } catch (err) {
      show('error', errText(err));
    }
  };
  const copyCode = (code) => {
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, code.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) show('success', 'Join code copied.');
        else show('error', 'Could not copy. Press and hold the code to copy it.');
      } catch (e) {
        show('error', 'Could not copy. Press and hold the code to copy it.');
      }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(() => show('success', 'Join code copied.')).catch(fallback);
    } else {
      fallback();
    }
  };

  const handleCreate = async () => {
    try {
      const res = await axios.post(`${API}/api/schools`, { name: newName, admin_email: adminEmail }, auth());
      show('success', `${res.data.school.name} created. Join code: ${res.data.school.join_code}`);
      setNewName('');
      setAdminEmail('');
      loadAll();
      loadMine();
    } catch (err) {
      show('error', errText(err));
    }
  };

  const cardStyle = { borderRadius: '18px', padding: '24px', border: '1px solid #f0f0f0', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: '24px' };
  const primaryBtn = { backgroundColor: '#1a237e', color: '#fff', borderRadius: '10px', padding: '10px 24px', fontWeight: '700', textTransform: 'none', ...bodyFont, '&:hover': { backgroundColor: '#283593' }, '&.Mui-disabled': { backgroundColor: '#c5cae9', color: '#fff' } };

  return (
    <Box style={{ background: '#fafafa', minHeight: '100vh', padding: isMobile ? '36px 20px' : '50px 80px', ...bodyFont }}>
      <Typography style={{ fontWeight: '800', color: '#0a0a0a', fontSize: isMobile ? '30px' : '38px', marginBottom: '24px', ...fontStyle }}>
        My Schools
      </Typography>

      {message && (
        <Alert severity={messageType} style={{ marginBottom: '24px', borderRadius: '10px' }} onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}

      <Card elevation={0} style={cardStyle}>
        <Typography style={{ fontWeight: '800', fontSize: '20px', marginBottom: '12px', ...fontStyle }}>Join a school</Typography>
        <Box style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <TextField label="Join code" value={joinCode} onChange={e => setJoinCode(e.target.value)} size="small" style={{ minWidth: '200px' }} />
          <Button variant="contained" onClick={handleJoin} disabled={!joinCode.trim()} sx={primaryBtn}>Join</Button>
        </Box>
      </Card>

      <Card elevation={0} style={cardStyle}>
        <Typography style={{ fontWeight: '800', fontSize: '20px', marginBottom: '12px', ...fontStyle }}>Schools I belong to</Typography>
        {mine.length === 0 ? (
          <Typography variant="body2" style={{ color: '#999' }}>You have not joined any school yet.</Typography>
        ) : mine.map(s => (
          <Box key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
            <Typography style={{ fontWeight: '600' }}>{s.name}</Typography>
            <Box style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              {s.role === 'school_admin' && (codes[s.id]
                ? (<>
                    <Chip label={`Code: ${codes[s.id]}`} size="small" style={{ backgroundColor: '#fff3e0', color: '#ff6f00', fontWeight: '700' }} />
                    <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => copyCode(codes[s.id])}>Copy</Button>
                  </>)
                : <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => showCode(s.id)}>Show join code</Button>)}
              {(s.role === 'school_admin' || s.role === 'teacher') && (
                <>
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => navigate(`/schools/${s.id}/questions`)}>Question bank</Button>
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => navigate(`/schools/${s.id}/exams`)}>Exams</Button>
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => navigate(`/schools/${s.id}/members`)}>Members</Button>
                </>
              )}
              <Chip label={ROLE_LABEL[s.role] || s.role} size="small" style={{ backgroundColor: '#e8eaf6', color: '#1a237e', fontWeight: '700' }} />
            </Box>
          </Box>
        ))}
      </Card>

      {isOwner && (
        <>
          <Card elevation={0} style={cardStyle}>
            <Typography style={{ fontWeight: '800', fontSize: '20px', marginBottom: '12px', ...fontStyle }}>Create a school (owner only)</Typography>
            <Box style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <TextField label="School name" value={newName} onChange={e => setNewName(e.target.value)} size="small" style={{ minWidth: '220px' }} />
              <TextField label="School admin's email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} size="small" style={{ minWidth: '260px' }} />
              <Button variant="contained" onClick={handleCreate} disabled={!newName.trim() || !adminEmail.trim()} sx={primaryBtn}>Create</Button>
            </Box>
          </Card>

          <Card elevation={0} style={cardStyle}>
            <Typography style={{ fontWeight: '800', fontSize: '20px', marginBottom: '12px', ...fontStyle }}>All schools</Typography>
            {all.length === 0 ? (
              <Typography variant="body2" style={{ color: '#999' }}>No schools yet.</Typography>
            ) : all.map(s => (
              <Box key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0', gap: '12px', flexWrap: 'wrap' }}>
                <Typography style={{ fontWeight: '600' }}>{s.name}</Typography>
                <Box style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => navigate(`/schools/${s.id}/questions`)}>Question bank</Button>
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => navigate(`/schools/${s.id}/exams`)}>Exams</Button>
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none' }} onClick={() => navigate(`/schools/${s.id}/members`)}>Members</Button>
                  <Chip label={`${s.members} members`} size="small" />
                  <Chip label={`Code: ${s.join_code}`} size="small" style={{ backgroundColor: '#fff3e0', color: '#ff6f00', fontWeight: '700' }} />
                </Box>
              </Box>
            ))}
          </Card>
        </>
      )}
    </Box>
  );
}

export default Schools;
