import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import PeopleIcon from '@mui/icons-material/People';
import PublicIcon from '@mui/icons-material/Public';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import SchoolIcon from '@mui/icons-material/School';
import { useAuth } from '../AuthContext';
import { formatDistanceToNow } from 'date-fns';

const API = process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com';
const auth = () => ({ headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });

const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap');
.nf { background:#f7f8fc; min-height:100vh; color:#171a33; font-family:'Figtree',sans-serif; }
.nf-wrap { max-width:1120px; margin:0 auto; padding:32px 20px 56px; }
.nf h1, .nf h2, .nf h3, .nf .nf-num { font-family:'Bricolage Grotesque',sans-serif; margin:0; }
.nf h1 { font-size:clamp(30px,4vw,44px); line-height:1.1; }
.nf h2 { font-size:25px; }
.nf h3 { font-size:19px; }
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
.nf-btn.red { background:#c62828; border-color:#c62828; box-shadow:0 5px 0 #7f1414; }
.nf-btn.ghost.on { background:#ed772f; border-color:#ed772f; color:#171a33; box-shadow:0 5px 0 #a94d12; }
.nf-btn:disabled { opacity:.5; animation:none; cursor:default; }
.nf-layout { display:grid; grid-template-columns:260px 1fr; gap:28px; align-items:start; }
.nf-rooms { display:flex; flex-direction:column; gap:14px; position:sticky; top:84px; max-height:calc(100vh - 100px); overflow-y:auto; padding:4px 4px 12px; }
.nf-rooms .nf-btn { justify-content:flex-start; text-align:left; flex:none; }
.nf-feed { display:flex; flex-direction:column; gap:22px; min-width:0; }
.nf-feed > .nf-card:hover { transform:none; }
.nf-feed textarea { width:100%; box-sizing:border-box; border:2px solid #dfe2ef; border-radius:14px; padding:12px; font:400 16px 'Figtree',sans-serif; resize:vertical; }
.nf-feed textarea:focus { outline:0; border-color:#ed772f; }
.nf-who { display:flex; align-items:center; gap:12px; }
.nf-who small { display:block; color:#575c78; }
.nf-avatar { width:42px; height:42px; flex:none; border-radius:50%; background:#202973; color:#fff; font-weight:700; display:flex; align-items:center; justify-content:center; }
.nf-text { white-space:pre-wrap; overflow-wrap:anywhere; }
.nf-reply { background:#f4f5fb; border-radius:14px; padding:12px; }
.nf-tools { display:flex; flex-wrap:wrap; gap:14px; align-items:center; }
@media (max-width:760px) { .nf-layout { grid-template-columns:minmax(0,1fr); } .nf-rooms { flex-direction:row; position:static; overflow-x:auto; } .nf-rooms .nf-btn { white-space:nowrap; } }
`;

const initials = (name) => (name || 'S').trim().split(/\s+/).map(n => n[0]).join('').toUpperCase().slice(0, 2);
const timeAgo = (date) => {
  try { return formatDistanceToNow(new Date(date), { addSuffix: true }); } catch { return ''; }
};

function Who({ name, date, extra }) {
  return (
    <div className="nf-who">
      <span className="nf-avatar">{initials(name)}</span>
      <div><b>{name}</b><small>{timeAgo(date)}{extra ? `, in ${extra}` : ''}</small></div>
    </div>
  );
}

function PostCard({ post, user, name, liked, onLike, onAskDelete, onError }) {
  const [replies, setReplies] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [text, setText] = useState('');
  const [count, setCount] = useState(Number(post.reply_count) || 0);
  const canDelete = (ownerId) => user && (ownerId === user.id || user.role === 'admin' || user.role === 'teacher');

  const loadReplies = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/community/${post.id}/replies`, auth());
      setReplies(res.data);
      setCount(res.data.length);
    } catch { onError('Could not load replies.'); }
    setLoading(false);
  };

  const toggle = () => {
    if (!open) loadReplies();
    setOpen(!open);
  };

  const sendReply = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await axios.post(`${API}/api/community/${post.id}/replies`,
        { student_id: user.id, student_name: name, content: text.trim() }, auth());
      setText('');
      await loadReplies();
    } catch { onError('Your reply was not sent. Please try again.'); }
    setSending(false);
  };

  const deleteReply = (id) => onAskDelete('reply', async () => {
    await axios.delete(`${API}/api/community/replies/${id}`, auth());
    setReplies(prev => prev.filter(r => r.id !== id));
    setCount(n => n - 1);
  });

  return (
    <div className="nf-card">
      <div className="nf-body">
        <Who name={post.student_name} date={post.created_at} extra={post.course_name} />
        <p className="nf-text">{post.content}</p>
        <div className="nf-tools">
          <button className={liked ? 'nf-btn ghost on' : 'nf-btn ghost'} aria-pressed={liked} disabled={!user} onClick={() => onLike(post.id)}>
            {liked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}{post.like_count || 0}
          </button>
          <button className={open ? 'nf-btn ghost on' : 'nf-btn ghost'} onClick={toggle}>
            <ChatBubbleOutlineIcon fontSize="small" />{count} {count === 1 ? 'Reply' : 'Replies'}
          </button>
          {canDelete(post.student_id) && (
            <button className="nf-btn red" aria-label="Delete post" onClick={() => onAskDelete('post')}><DeleteIcon fontSize="small" /></button>
          )}
        </div>
        {open && (
          <>
            {loading && <p>Loading replies...</p>}
            {replies.map(r => (
              <div className="nf-reply" key={r.id}>
                <Who name={r.student_name} date={r.created_at} />
                <p className="nf-text" style={{ marginTop: 8 }}>{r.content}</p>
                {canDelete(r.student_id) && (
                  <button className="nf-btn ghost" style={{ marginTop: 10 }} onClick={() => deleteReply(r.id)}><DeleteIcon fontSize="small" />Delete</button>
                )}
              </div>
            ))}
            {user ? (
              <>
                <textarea rows={2} aria-label="Your reply" placeholder="Write a reply..." value={text} onChange={e => setText(e.target.value)} />
                <button className="nf-btn" disabled={!text.trim() || sending} onClick={sendReply}><SendIcon fontSize="small" />{sending ? 'Sending...' : 'Reply'}</button>
              </>
            ) : <p>Log in to reply.</p>}
          </>
        )}
      </div>
    </div>
  );
}

function Community() {
  const { user } = useAuth();
  const userId = user?.id;
  const name = user?.name || user?.email || 'Student';
  const [posts, setPosts] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrolled, setEnrolled] = useState([]);
  const [likes, setLikes] = useState([]);
  const [room, setRoom] = useState(null);
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null); // { what, run }

  const loadPosts = async () => {
    try {
      const url = room ? `${API}/api/community/course/${room.id}` : `${API}/api/community`;
      const res = await axios.get(url, auth());
      setPosts(res.data);
    } catch { setError('Could not load posts. Please refresh the page.'); }
    setLoading(false);
  };

  useEffect(() => {
    setLoading(true);
    setPosts([]);
    loadPosts();
  }, [room]);

  useEffect(() => {
    axios.get(`${API}/api/courses`).then(res => setCourses(res.data)).catch(err => console.log(err));
    if (!userId) return;
    axios.get(`${API}/api/community/likes/${userId}`, auth()).then(res => setLikes(res.data)).catch(err => console.log(err));
    axios.get(`${API}/api/enrollments/${userId}`, auth()).then(res => setEnrolled(res.data.map(c => c.id))).catch(err => console.log(err));
  }, [userId]);

  const publish = async () => {
    if (!text.trim()) return;
    setPosting(true);
    try {
      await axios.post(`${API}/api/community`, {
        student_id: userId, student_name: name,
        course_id: room?.id || null, course_name: room?.title || null,
        content: text.trim()
      }, auth());
      setText('');
      await loadPosts();
    } catch { setError('Your post was not sent. Please try again.'); }
    setPosting(false);
  };

  const like = async (postId) => {
    try {
      const res = await axios.post(`${API}/api/community/${postId}/like`, { student_id: userId }, auth());
      const on = res.data.liked;
      setLikes(prev => (on ? [...prev, postId] : prev.filter(id => id !== postId)));
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, like_count: Number(p.like_count || 0) + (on ? 1 : -1) } : p));
    } catch { setError('Your like was not saved.'); }
  };

  const deletePost = (id) => async () => {
    await axios.delete(`${API}/api/community/${id}`, auth());
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const confirmDelete = async () => {
    const { what, run } = pending;
    setPending(null);
    try { await run(); } catch { setError(`The ${what} was not deleted.`); }
  };

  // Courses the person is enrolled in come first
  const rooms = [...courses].sort((a, b) => enrolled.includes(b.id) - enrolled.includes(a.id));

  return (
    <div className="nf">
      <style>{css}</style>
      <div className="nf-wrap">
        <div className="nf-badge"><PeopleIcon fontSize="small" />Community</div>
        <h1>Learn together, grow together</h1>
        <p style={{ marginTop: 12 }}>Ask questions, share what you have learned and help other students.</p>
        <div className="nf-stats">
          <div className="nf-stat"><ChatBubbleOutlineIcon /><span className="nf-num">{posts.length}</span>posts</div>
          <div className="nf-stat"><MenuBookIcon /><span className="nf-num">{courses.length}</span>course rooms</div>
        </div>

        <div className="nf-layout">
          <nav className="nf-rooms" aria-label="Course rooms">
            <button className={!room ? 'nf-btn ghost on' : 'nf-btn ghost'} onClick={() => setRoom(null)}><PublicIcon fontSize="small" />General feed</button>
            {rooms.map(c => (
              <button key={c.id} className={room?.id === c.id ? 'nf-btn ghost on' : 'nf-btn ghost'} onClick={() => setRoom(c)}>
                {enrolled.includes(c.id) ? <SchoolIcon fontSize="small" /> : <MenuBookIcon fontSize="small" />}{c.title}
              </button>
            ))}
          </nav>

          <div className="nf-feed">
            <h2>{room ? room.title : 'General feed'}</h2>
            <div className="nf-card">
              <div className="nf-body">
                {user ? (
                  <>
                    <textarea rows={4} aria-label="Your post" value={text} onChange={e => setText(e.target.value)}
                      placeholder={room ? `Share something about ${room.title}...` : 'Ask a question or share what you have learned...'} />
                    <button className="nf-btn orange" disabled={!text.trim() || posting} onClick={publish}><SendIcon fontSize="small" />{posting ? 'Posting...' : 'Post'}</button>
                  </>
                ) : (
                  <>
                    <p>Log in to join the conversation.</p>
                    <a className="nf-btn" href="/login" style={{ textDecoration: 'none' }}>Log in</a>
                  </>
                )}
              </div>
            </div>

            {loading && <p>Loading posts...</p>}
            {!loading && posts.length === 0 && <p>No posts yet. Be the first to share something.</p>}
            {posts.map(p => (
              <PostCard key={p.id} post={p} user={user} name={name} liked={likes.includes(p.id)} onLike={like} onError={setError}
                onAskDelete={(what, run) => setPending({ what, run: run || deletePost(p.id) })} />
            ))}
          </div>
        </div>
      </div>

      <Dialog open={!!pending} onClose={() => setPending(null)}>
        <DialogTitle>Delete this {pending?.what}?</DialogTitle>
        <DialogContent>This cannot be undone.</DialogContent>
        <DialogActions style={{ padding: '12px 24px 24px', gap: 8 }}>
          <button className="nf-btn ghost" onClick={() => setPending(null)}>Cancel</button>
          <button className="nf-btn red" onClick={confirmDelete}>Delete</button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError('')}>
        <Alert severity="error" onClose={() => setError('')}>{error}</Alert>
      </Snackbar>
    </div>
  );
}

export default Community;