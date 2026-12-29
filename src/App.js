import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import Lessons from './pages/Lessons';
import Quiz from './pages/Quiz';
import Dashboard from './pages/Dashboard';
import MathematicalTools from './pages/MathematicalTools';
import QuadraticExplorer from './pages/QuadraticExplorer';
import LinearExplorer from "./pages/LinearExplorer";
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Badges from './pages/Badges';
import LessonBuilder from './pages/LessonBuilder';
import CourseLessons from './pages/CourseLessons';
import ProtectedRoute from './ProtectedRoute';
import Home from './pages/Home';
import VerifyEmail from './pages/VerifyEmail';
import { Menu, MenuItem, useMediaQuery } from '@mui/material';
import { useAuth } from './AuthContext';
import PrivacyPolicy from './pages/PrivacyPolicy';
import NairafameAI from './pages/NairafameAI';
import Community from './pages/Community';
import ResetPassword from './pages/ResetPassword';
import PendingSubmissions from './pages/PendingSubmissions';
import About from './pages/About';
import Portfolio from './pages/Portfolio';
import TeacherInbox from "./pages/TeacherInbox";
import SetTheoryExplorer from './pages/SetTheoryExplorer';
import LiveQuiz from './pages/LiveQuiz';
import WaecPractice from './pages/WaecPractice';
import WaecHome from './pages/WaecHome';
import WaecCbt from './pages/WaecCbt';
import WaecCbtHistory from './pages/WaecCbtHistory';
import WaecCbtSession from './pages/WaecCbtSession';
import WaecQuestion from './pages/WaecQuestion';
import WaecObjective from './pages/WaecObjective';
import WaecObjectiveQuestion from './pages/WaecObjectiveQuestion';
import WaecObjectiveSession from './pages/WaecObjectiveSession';
import WaecObjectiveResults from './pages/WaecObjectiveResults';
import Schools from './pages/Schools';
import QuestionBank from './pages/QuestionBank';
import SchoolExams from './pages/SchoolExams';
import SchoolMembers from './pages/SchoolMembers';
import SchoolExamsStudent from './pages/SchoolExamsStudent';
import SchoolResults from './pages/SchoolResults';
import SchoolReportSetup from './pages/SchoolReportSetup';
import SchoolScores from './pages/SchoolScores';
import SchoolRecords from './pages/SchoolRecords';

function Navbar() {
  const { user, logout } = useAuth();
  const isMobile = useMediaQuery('(max-width:700px)');
  const [menuAnchor, setMenuAnchor] = useState(null);
  const menuOpen = Boolean(menuAnchor);

  const closeMenu = () => setMenuAnchor(null);
  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Courses', path: '/courses' },
    { label: 'Math Tools', path: '/math-tools' },
    { label: 'Live Quiz', path: '/live-quiz' },
    { label: 'WAEC Practice', path: '/waec' },
    { label: 'JAMB Practice', path: '/jamb' },
    { label: 'Community', path: '/community' },
    { label: 'Our Founder', path: '/oyekola-toheeb' },
  ];

  if (user) {
    navItems.push({ label: 'Schools', path: '/schools' });
  }
  if (user && user.role === 'student') {
    navItems.push({ label: 'My Exams', path: '/my-exams' });
  }

  if (!user) {
    navItems.push(
      { label: 'Login', path: '/login' },
      { label: 'Register', path: '/register' }
    );
  }

  if (user && user.role === 'student') {
    navItems.push(
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Badges', path: '/badges' },
      { label: 'Logout', path: '/', action: logout }
    );
  }

  if (user && user.role === 'teacher') {
    navItems.push(
      { label: 'My Dashboard', path: '/teacher' },
      { label: 'Logout', path: '/', action: logout }
    );
  }

  if (user && user.role === 'admin') {
    navItems.push(
      { label: 'Student View', path: '/dashboard' },
      { label: 'Teacher View', path: '/teacher' },
      { label: 'Admin Panel', path: '/admin' },
      { label: 'Badges', path: '/badges' },
      { label: 'Logout', path: '/', action: logout }
    );
  }

  const handleItemClick = (item) => {
    if (item.action) item.action();
    closeMenu();
  };

  const navStyles = {
    wrapper: {
      backgroundColor: '#1E2A78',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      height: '64px',
      position: 'sticky',
      top: 0,
      zIndex: 1100,
    },
    logoArea: { display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' },
    logoMark: {
      width: '40px',
      height: '40px',
      borderRadius: '10px',
      backgroundColor: '#162060',
      border: '1.5px solid rgba(245,158,11,0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    logoName: { fontSize: '17px', fontWeight: '500', color: '#fff', letterSpacing: '-0.3px', lineHeight: '1.1' },
    logoSub: { fontSize: '10px', color: '#F59E0B', letterSpacing: '0.18em', fontWeight: '500', textTransform: 'uppercase' },
    navLinks: { display: 'flex', alignItems: 'center', gap: '8px' },
    navLink: {
      color: 'rgba(255,255,255,0.78)',
      textDecoration: 'none',
      fontSize: '14px',
      padding: '6px 12px',
      borderRadius: '6px',
      transition: 'color 0.15s, background 0.15s',
    },
    btnGhost: {
      fontSize: '13px',
      fontWeight: '500',
      color: 'rgba(255,255,255,0.85)',
      background: 'transparent',
      border: '1.5px solid rgba(255,255,255,0.25)',
      borderRadius: '8px',
      padding: '7px 18px',
      cursor: 'pointer',
      textDecoration: 'none',
      display: 'inline-block',
      lineHeight: '1.4',
    },
    btnPrimary: {
      fontSize: '13px',
      fontWeight: '500',
      color: '#1E2A78',
      background: '#F59E0B',
      border: 'none',
      borderRadius: '8px',
      padding: '8px 20px',
      cursor: 'pointer',
      textDecoration: 'none',
      display: 'inline-block',
      lineHeight: '1.4',
    },
    userGreeting: { fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginLeft: '12px', whiteSpace: 'nowrap' },
    hamburger: {
      background: 'none',
      border: 'none',
      color: '#fff',
      cursor: 'pointer',
      fontSize: '24px',
      display: 'flex',
      alignItems: 'center',
      padding: '4px',
    },
  };

  // The link for the current page turns orange
  const linkStyle = ({ isActive }) => ({
    ...navStyles.navLink,
    ...(isActive && { background: '#ff6f00', color: '#10163f', fontWeight: 700 }),
  });

  return (
    <nav style={navStyles.wrapper}>
      <Link to="/" style={navStyles.logoArea}>
        <div style={navStyles.logoMark}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 2L4 7.5v7L11 20l7-5.5v-7L11 2z" fill="#F59E0B" opacity="0.9" />
            <path d="M11 7l-3.5 2.5v3.5L11 15l3.5-2V9.5L11 7z" fill="#fff" />
          </svg>
        </div>
        <div>
          <div style={navStyles.logoName}>Nairafame</div>
          <div style={navStyles.logoSub}>Academy</div>
        </div>
      </Link>

      {!isMobile ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <div style={navStyles.navLinks}>
            {navItems
              .filter((item) => !item.action && !['/login', '/register'].includes(item.path))
              .map((item) => (
                <NavLink key={item.label} to={item.path} style={linkStyle}>
                  {item.label}
                </NavLink>
              ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '16px' }}>
            {!user && (
              <>
                <Link to="/login" style={navStyles.btnGhost}>Login</Link>
                <Link to="/register" style={navStyles.btnPrimary}>Get started</Link>
              </>
            )}
            {user && (
              <>
                <span style={{ ...navStyles.userGreeting, display: 'inline-flex', alignItems: 'center', gap: '8px' }}><span style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ff6f00', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', textTransform: 'uppercase' }}>{(user.name || '?').trim().charAt(0)}</span>{user.name}</span>
                <Link to="/" onClick={logout} style={navStyles.btnGhost}>Logout</Link>
              </>
            )}
          </div>
        </div>
      ) : (
        <>
          <button
            style={navStyles.hamburger}
            aria-label="Open navigation menu"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
          >
            &#9776;
          </button>
          <Menu anchorEl={menuAnchor} open={menuOpen} onClose={closeMenu} keepMounted>
            {navItems.map((item) => (
              <MenuItem
                key={`${item.label}-${item.path}`}
                component={item.action ? Link : NavLink}
                to={item.path}
                onClick={() => handleItemClick(item)}
                sx={{ '&.active': { backgroundColor: '#ff6f00', color: '#10163f', fontWeight: 700 } }}
              >
                {item.label}
              </MenuItem>
            ))}
            {user && <MenuItem disabled>{user.name}</MenuItem>}
          </Menu>
        </>
      )}
    </nav>
  );
}

function NairafameAIWrapper() {
  const { user } = useAuth();
  return <NairafameAI user={user} />;
}

// Only these roles can open the page
const guard = (page, roles = ['student', 'teacher', 'admin']) => (
  <ProtectedRoute allowedRoles={roles}>{page}</ProtectedRoute>
);

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:course_id/lessons" element={<Lessons />} />
        <Route path="/courses/:course_id/lessons/:lesson_id/quiz" element={<Quiz />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/ai-tutor" element={<NairafameAIWrapper />} />
        <Route path="/community" element={<Community />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/about" element={<About />} />
        <Route path="/waec/objective/practice/:sessionId" element={guard(<WaecObjectiveSession />)} />
        <Route path="/waec/objective/results/:sessionId" element={guard(<WaecObjectiveResults />)} />
        <Route path="/waec/objective" element={guard(<WaecObjective />)} />
        <Route path="/waec/objective/question/:id" element={guard(<WaecObjectiveQuestion />)} />
        <Route path="/waec/cbt" element={guard(<WaecCbt />)} />
        <Route path="/waec/cbt/history" element={guard(<WaecCbtHistory />)} />
        <Route path="/waec/cbt/:sessionId" element={guard(<WaecCbtSession />)} />
        <Route path="/waec" element={guard(<WaecHome />)} />
        <Route path="/jamb" element={guard(<WaecHome key="jamb" />)} />
        <Route path="/jamb/objective" element={guard(<WaecObjective key="jamb" />)} />
        <Route path="/jamb/cbt" element={guard(<WaecCbt key="jamb" />)} />
        <Route path="/jamb/cbt/history" element={guard(<WaecCbtHistory key="jamb" />)} />
        <Route path="/jamb/cbt/:sessionId" element={guard(<WaecCbtSession key="jamb" />)} />
        <Route path="/jamb/practice/:sessionId" element={guard(<WaecObjectiveSession />)} />
        <Route path="/jamb/results/:sessionId" element={guard(<WaecObjectiveResults />)} />
        <Route path="/jamb/question/:id" element={guard(<WaecObjectiveQuestion />)} />
        <Route path="/waec/theory" element={guard(<WaecPractice />)} />
        <Route path="/waec/question/:id" element={guard(<WaecQuestion />)} />
        <Route path="/teacher/inbox" element={<TeacherInbox />} />
        <Route path="/oyekola-toheeb" element={<Portfolio />} />
        <Route path="/dashboard" element={guard(<Dashboard />, ['student', 'admin'])} />
        <Route path="/badges" element={guard(<Badges />, ['student', 'admin'])} />
        <Route path="/math-tools" element={<MathematicalTools />} />
        <Route path="/math-tools/linear-explorer" element={<LinearExplorer />} />
        <Route path="/math-tools/quadratic-explorer" element={guard(<QuadraticExplorer />)} />
        <Route path="/live-quiz" element={guard(<LiveQuiz />, ['student', 'admin'])} />
        <Route path="/teacher" element={guard(<TeacherDashboard />, ['teacher', 'admin'])} />
        <Route path="/admin" element={guard(<AdminDashboard />, ['admin'])} />
        <Route path="/courses/:course_id/lessons/:lesson_id/builder" element={guard(<LessonBuilder />, ['teacher', 'admin'])} />
        <Route path="/teacher/course/:course_id/lessons" element={guard(<CourseLessons />, ['teacher', 'admin'])} />
        <Route path="/teacher/pending" element={guard(<PendingSubmissions />, ['teacher', 'admin'])} />
        <Route path="/math-tools/set-theory-explorer" element={guard(<SetTheoryExplorer />)} />
        <Route path="/schools" element={guard(<Schools />)} />
        <Route path="/schools/:schoolId/questions" element={guard(<QuestionBank />)} />
        <Route path="/schools/:schoolId/exams" element={guard(<SchoolExams />)} />
        <Route path="/schools/:schoolId/records" element={guard(<SchoolRecords />)} />
        <Route path="/schools/:schoolId/scores" element={guard(<SchoolScores />)} />
        <Route path="/schools/:schoolId/report-setup" element={guard(<SchoolReportSetup />)} />
        <Route path="/schools/:schoolId/members" element={guard(<SchoolMembers />)} />
        <Route path="/my-exams" element={guard(<SchoolExamsStudent />)} />
        <Route path="/schools/:schoolId/exams/:examId/results" element={guard(<SchoolResults />)} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;