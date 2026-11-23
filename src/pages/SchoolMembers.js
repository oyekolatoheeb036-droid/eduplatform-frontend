import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, Typography, useMediaQuery } from '@mui/material';
import { useAuth } from '../AuthContext';
import { API } from '../config';

const ROLE_LABEL = { school_admin: 'School admin', teacher: 'Teacher', student: 'Student' };
const primaryBtn = { backgroundColor: '#ff6f00', color: '#fff', borderRadius: '12px', px: 3, textTransform: 'none', fontWeight: 700, boxShadow: '0 4px 0 #B45309, 0 8px 16px rgba(255,111,0,0.35)', transition: 'transform 0.15s ease, box-shadow 0.15s ease', '&:hover': { backgroundColor: '#F59E0B', transform: 'translateY(-2px)' }, '&:active': { transform: 'translateY(3px)', boxShadow: '0 1px 0 #B45309' }, '&.Mui-disabled': { backgroundColor: '#E4E7F2', color: '#9aa0b8', boxShadow: 'none' } };
const cardStyle = { borderRadius: '20px', padding: '24px', marginBottom: '22px', border: '1px solid #E4E7F2', borderTop: '4px solid #ff6f00', background: '#fff', boxShadow: '0 1px 2px rgba(26,35,126,0.06), 0 6px 16px rgba(26,35,126,0.08), 0 16px 32px rgba(26,35,126,0.06)', transition: 'transform 0.25s ease, box-shadow 0.25s ease', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 2px 4px rgba(26,35,126,0.08), 0 12px 24px rgba(26,35,126,0.12), 0 24px 48px rgba(26,35,126,0.10)' } };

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
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTyped, setDeleteTyped] = useState('');
  const [logoUrl, setLogoUrl] = useState(null);
  const [logoBusy, setLogoBusy] = useState(false);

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
    loadLogo();
    // eslint-disable-next-line
  }, [schoolId]);

  const loadLogo = () => {
    axios.get(API + '/api/schools/' + schoolId + '/logo', auth())
      .then(res => setLogoUrl(res.data.logo_url || null))
      .catch(() => {});
  };

  const uploadLogo = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setLogoBusy(true);
    const data = new FormData();
    data.append('image', file);
    axios.post(API + '/api/schools/' + schoolId + '/logo', data, auth())
      .then(res => { setLogoUrl(res.data.logo_url); show('success', 'School logo updated!'); })
      .catch(err => show('error', errText(err)))
      .finally(() => setLogoBusy(false));
  };

  const removeLogo = () => {
    if (!window.confirm('Remove the school logo?')) return;
    setLogoBusy(true);
    axios.delete(API + '/api/schools/' + schoolId + '/logo', auth())
      .then(() => { setLogoUrl(null); show('success', 'School logo removed.'); })
      .catch(err => show('error', errText(err)))
      .finally(() => setLogoBusy(false));
  };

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

  const closeDelete = () => { if (!busy) { setDeleteOpen(false); setDeleteTyped(''); } };

  const deleteSchool = () => {
    setBusy(true);
    axios.delete(API + '/api/schools/' + schoolId, { ...auth(), data: { name: deleteTyped.trim() } })
      .then(() => navigate('/schools'))
      .catch(err => { show('error', errText(err)); setDeleteOpen(false); setDeleteTyped(''); setBusy(false); });
  };

  const add = () => {
    setBusy(true);
    axios.post(`${API}/api/schools/${schoolId}/members`, { email, role }, auth())
      .then(res => { show('success', res.data.message || 'Member added!'); setEmail(''); loadMembers(); })
      .catch(err => show('error', errText(err)))
      .finally(() => setBusy(false));
  };

  return (
    <Box sx={{ padding: isMobile ? '16px' : '32px max(32px, calc((100% - 900px) / 2))', background: '#F4F6FC', minHeight: '100vh', ...bodyFont }}>
      <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '24px', mb: 3.5, p: isMobile ? '24px 20px' : '36px 44px', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a237e 55%, #1E2A78 100%)', boxShadow: '0 4px 8px rgba(10,10,10,0.15), 0 16px 32px rgba(26,35,126,0.25), 0 32px 64px rgba(26,35,126,0.18)' }}>
        <Box sx={{ position: 'absolute', right: '-30px', top: '-40px', width: '200px', height: '230px', background: '#ff6f00', opacity: 0.92, clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />
        <Box sx={{ position: 'absolute', right: '130px', bottom: '-50px', width: '110px', height: '126px', background: 'rgba(255,255,255,0.10)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: isMobile ? 'none' : 'block' }} />
        <Button size="small" onClick={() => navigate('/schools')} sx={{ position: 'relative', textTransform: 'none', color: '#E4E7F2', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '10px', px: 1.75, mb: 1.5, ...bodyFont, '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.12)' } }}>← Back to schools</Button>
        {schoolName && (<Typography sx={{ position: 'relative', color: '#ff6f00', fontWeight: 700, fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', mb: 1, ...bodyFont }}>{schoolName}</Typography>)}
        <Typography sx={{ position: 'relative', color: '#fff', fontWeight: 800, fontSize: isMobile ? '32px' : '42px', lineHeight: 1.1, ...fontStyle }}>Members</Typography>
        <Typography sx={{ position: 'relative', color: '#E4E7F2', fontSize: isMobile ? '14px' : '16px', mt: 1.25, ...bodyFont }}>Add people, change roles and manage who belongs to this school.</Typography>
      </Box>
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
          <Box key={m.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap', p: 1.5, mb: 1.25, borderRadius: '14px', background: '#F6F7FC', border: '1px solid #E4E7F2' }}>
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

      {canAdd && (
        <Card sx={cardStyle}>
          <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1 }}>School logo</Typography>
          <Typography variant="body2" sx={{ mb: 1.5 }}>Shown at the top of the exam page when your students write an exam. Use a square image (PNG, JPG or WebP, up to 2 MB).</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            {logoUrl ? (
              <img src={logoUrl} alt="School logo" style={{ height: 80, width: 80, objectFit: 'contain' }} />
            ) : (
              <Box sx={{ width: 80, height: 80, borderRadius: '50%', background: '#e8eaf6', color: '#1a237e', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fontStyle, fontWeight: 800, fontSize: '32px' }}>{(schoolName || '?').trim().charAt(0).toUpperCase()}</Box>
            )}
            <Button component="label" variant="outlined" disabled={logoBusy} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', color: '#1a237e', borderColor: '#1a237e' }}>
              {logoBusy ? 'Uploading...' : logoUrl ? 'Replace logo' : 'Upload logo'}
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={uploadLogo} />
            </Button>
            {logoUrl && <Button color="error" disabled={logoBusy} onClick={removeLogo} sx={{ textTransform: 'none' }}>Remove</Button>}
          </Box>
        </Card>
      )}

      {canAdd && schoolName && (
        <Card sx={{ ...cardStyle, borderTop: '4px solid #d32f2f' }}>
          <Typography sx={{ ...fontStyle, fontWeight: 700, mb: 1, color: '#d32f2f' }}>Delete this school</Typography>
          <Typography variant="body2" sx={{ mb: 1.5 }}>The school is hidden from everyone. Exams, questions and results are kept, and the Nairafame owner can restore it.</Typography>
          <Button color="error" variant="contained" disabled={busy} sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '12px' }} onClick={() => setDeleteOpen(true)}>Delete school</Button>
        </Card>
      )}

      <Dialog open={deleteOpen} onClose={closeDelete} fullWidth maxWidth="xs">
        <DialogTitle sx={{ ...fontStyle, fontWeight: 700 }}>Delete {schoolName}?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>Members will no longer see this school, its exams or its join code. To confirm, type the school name exactly:</Typography>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>{schoolName}</Typography>
          <TextField size="small" fullWidth autoFocus value={deleteTyped} onChange={e => setDeleteTyped(e.target.value)} placeholder="Type the school name" />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button disabled={busy} onClick={closeDelete} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button color="error" variant="contained" disabled={busy || deleteTyped.trim() !== schoolName.trim()} onClick={deleteSchool} sx={{ textTransform: 'none', fontWeight: 700 }}>Delete school</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default SchoolMembers;
