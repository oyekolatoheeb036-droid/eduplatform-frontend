import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import { useAuth } from '../AuthContext';
import { API } from '../config';

const ROLE_LABEL = { school_admin: 'School admin', teacher: 'Teacher', student: 'Student' };
const primaryBtn = { backgroundColor: '#1a237e', color: '#fff', textTransform: 'none', fontWeight: 600, '&:hover': { backgroundColor: '#283593' }, '&.Mui-disabled': { backgroundColor: '#c5cae9', color: '#fff' } };
const cardStyle = { borderRadius: '18px', padding: '20px', marginBottom: '16px' };

function SchoolMembers() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isMobile = useMediaQuery('(max-width:600px)');
  const fontStyle = { fontFamily: "'Space Grotesk', sans-serif" };
  const bodyFont = { fontFamily: "'Inter', sans-serif" };
  const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
  const errText = (err) => err.response?.data?.error || 'Something went wrong.';

  const [members, setMembers] = useState([]);
  const [schoolName, setSchoolName] = useState('');
  const [myRole, setMyRole] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('teacher');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const [busy, setBusy] = useState(false);

  const show = (type, text) => { setMessageType(type); setMessage(text); };
  const isOwner = user?.role === 'admin';
  const canAdd = isOwner || myRole === 'school_admin';

  const loadMembers = () => {
    axios.get(`${API}/api/schools/${schoolId}/members`, auth())
      .then(res => setMembers(res.data))
      .catch(err => show('error', errText(err)));
  };

  useEffect(() => {
    axios.get(`${API}/api/schools/mine`, auth())
      .then(res => {
        const s = res.data.find(x => String(x.id) === String(schoolId));
        if (s) { setSchoolName(s.name); setMyRole(s.role); }
      })
      .catch(() => {});
    loadMembers();
    // eslint-disable-next-line
  }, [schoolId]);

  const removeMember = (m) => {
    if (!window.confirm('Remove ' + m.name + ' from this school? Their past results are kept.')) return;
    setBusy(true);
    axios.delete(API + '/api/schools/' + schoolId + '/members/' + m.id, auth())
      .then(res => { show('success', res.data.message || 'Member removed.'); loadMembers(); })
      .catch(err => show('error', errText(err)))
      .finally(() => setBusy(false));
  };

  const changeRole = (m, newRole) => {
    setBusy(true);
    axios.patch(API + '/api/schools/' + schoolId + '/members/' + m.id, { role: newRole }, auth())
      .then(res => { show('success', res.data.message || 'Role changed.'); loadMembers(); })
      .catch(err => show('error', errText(err)))
      .finally(() => setBusy(false));
  };

  const add = () => {
    setBusy(true);
    axios.post(`${API}/api/schools/${schoolId}/members`, { email, role }, auth())
      .then(res => { show('success', res.data.message || 'Member added!'); setEmail(''); loadMembers(); })
      .catch(err => show('error', errText(err)))
      .finally(() => setBusy(false));
  };

  return (
    <Box sx={{ maxWidth: 900, margin: '0 auto', padding: isMobile ? '16px' : '32px', background: '#fafafa', minHeight: '100vh', ...bodyFont }}>
      <Button size="small" sx={{ textTransform: 'none', mb: 1 }} onClick={() => navigate('/schools')}>Back to schools</Button>
      <Typography variant="h4" sx={{ ...fontStyle, fontWeight: 700, color: '#1a237e', mb: 2 }}>Members{schoolName ? ': ' + schoolName : ''}</Typography>
      {message && <Alert severity={messageType} onClose={() => setMessage('')} sx={{ mb: 2 }}>{message}</Alert>}

      {canAdd && (
        <Card sx={cardStyle}>
          <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Add a member</Typography>
          <Typography variant="body2" sx={{ mb: 1.5 }}>The person must already have a verified account on Nairafame.</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <TextField size="small" label="Email" value={email} onChange={e => setEmail(e.target.value)} sx={{ minWidth: 240 }} />
            <TextField size="small" select label="Role" value={role} onChange={e => setRole(e.target.value)} sx={{ minWidth: 140 }}>
              <MenuItem value="teacher">Teacher</MenuItem>
              <MenuItem value="student">Student</MenuItem>
              {isOwner && <MenuItem value="school_admin">School admin</MenuItem>}
            </TextField>
            <Button sx={primaryBtn} disabled={busy || !email.trim()} onClick={add}>Add</Button>
          </Box>
        </Card>
      )}

      <Card sx={cardStyle}>
        <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>Members ({members.length})</Typography>
        {members.length === 0 && <Typography variant="body2">No members to show.</Typography>}
        {members.map(m => (
          <Box key={m.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap', py: 1, borderBottom: '1px solid #f0f0f0' }}>
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{m.name}</Typography>
              <Typography variant="body2" sx={{ color: '#666', wordBreak: 'break-all' }}>{m.email}</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip size="small" label={ROLE_LABEL[m.role] || m.role} style={{ backgroundColor: '#e8eaf6', color: '#1a237e', fontWeight: 700 }} />
              {canAdd && (isOwner || m.role !== 'school_admin') && (
                <>
                  <TextField size="small" select label="Role" value={m.role} disabled={busy} onChange={e => changeRole(m, e.target.value)} sx={{ minWidth: 130 }}>
                    <MenuItem value="teacher">Teacher</MenuItem>
                    <MenuItem value="student">Student</MenuItem>
                    {isOwner && <MenuItem value="school_admin">School admin</MenuItem>}
                  </TextField>
                  <Button size="small" color="error" variant="outlined" disabled={busy} sx={{ textTransform: 'none' }} onClick={() => removeMember(m)}>Remove</Button>
                </>
              )}
            </Box>
          </Box>
        ))}
      </Card>
    </Box>
  );
}

export default SchoolMembers;
