import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import StarIcon from '@mui/icons-material/Star';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import SchoolIcon from '@mui/icons-material/School';
import QuizIcon from '@mui/icons-material/Quiz';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const allBadges = [
  {
    id: 1,
    name: 'First Step',
    description: 'Complete your first lesson',
    icon: <MenuBookIcon style={{ fontSize: '50px' }} />,
    color: '#0288d1',
    requirement: 'complete_lesson'
  },
  {
    id: 2,
    name: 'Quiz Master',
    description: 'Pass your first quiz',
    icon: <QuizIcon style={{ fontSize: '50px' }} />,
    color: '#ff6f00',
    requirement: 'pass_quiz'
  },
  {
    id: 3,
    name: 'Scholar',
    description: 'Enroll in 2 courses',
    icon: <SchoolIcon style={{ fontSize: '50px' }} />,
    color: '#4caf50',
    requirement: 'enroll_courses'
  },
  {
    id: 4,
    name: 'On Fire',
    description: 'Complete 3 lessons',
    icon: <LocalFireDepartmentIcon style={{ fontSize: '50px' }} />,
    color: '#f44336',
    requirement: 'complete_lessons'
  },
  {
    id: 5,
    name: 'Star Student',
    description: 'Score 100% on a quiz',
    icon: <StarIcon style={{ fontSize: '50px' }} />,
    color: '#9c27b0',
    requirement: 'perfect_quiz'
  },
  {
    id: 6,
    name: 'Champion',
    description: 'Complete all lessons in a course',
    icon: <EmojiEventsIcon style={{ fontSize: '50px' }} />,
    color: '#ff6f00',
    requirement: 'complete_course'
  }
];

function Badges() {
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [stats, setStats] = useState({
    completed_lessons: 0,
    passed_quizzes: 0,
    enrolled_courses: 0,
    perfect_quizzes: 0
  });
  const { user } = useAuth();
  const student_id = user?.id;

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get((process.env.REACT_APP_API_URL || 'https://eduplatform-api-pol1.onrender.com') + `/api/dashboard/${student_id}`, { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
      const data = res.data;

      const completedLessons = data.enrolled_courses.reduce(
        (acc, course) => acc + parseInt(course.completed_lessons || 0), 0
      );
      const passedQuizzes = data.quiz_results.filter(q => q.percentage >= 70).length;
      const perfectQuizzes = data.quiz_results.filter(q => q.percentage === 100).length;
      const enrolledCourses = data.stats.total_enrolled;

      setStats({
        completed_lessons: completedLessons,
        passed_quizzes: passedQuizzes,
        enrolled_courses: enrolledCourses,
        perfect_quizzes: perfectQuizzes
      });

      const earned = [];
      if (completedLessons >= 1) earned.push(1);
      if (passedQuizzes >= 1) earned.push(2);
      if (enrolledCourses >= 2) earned.push(3);
      if (completedLessons >= 3) earned.push(4);
      if (perfectQuizzes >= 1) earned.push(5);

      setEarnedBadges(earned);
    } catch (err) {
      console.log(err);
    }
  };

  const totals = [
    [stats.completed_lessons, 'Lessons completed', <MenuBookIcon />],
    [stats.passed_quizzes, 'Quizzes passed', <QuizIcon />],
    [stats.enrolled_courses, 'Courses enrolled', <SchoolIcon />],
    [stats.perfect_quizzes, 'Perfect scores', <StarIcon />]
  ];

  return (
    <div className="bd">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap');
        .bd { background:#f7f8fc; min-height:100vh; color:#171a33; font-family:'Figtree',sans-serif; }
        .bd-wrap { max-width:1040px; margin:0 auto; padding:40px 20px; }
        .bd h1, .bd h3, .bd b { font-family:'Bricolage Grotesque',sans-serif; margin:0; }
        .bd p { margin:4px 0 0; color:#575c78; }
        .bd h1 { display:flex; align-items:center; gap:10px; }
        .bd-tag { display:inline-flex; align-items:center; gap:6px; background:#fdf3e2; color:#202973; font-weight:700; border-radius:999px; padding:6px 14px; margin-bottom:14px; }
        .bd h1 svg, .bd-stats svg { color:#ed772f; }
        .bd-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:14px; margin:28px 0; }
        .bd-stats div, .bd-card { background:#fff; border:1px solid #e6e8f2; border-radius:14px; padding:18px; }
        .bd-stats b { display:block; font-size:28px; color:#202973; }
        .bd-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr)); gap:16px; }
        .bd-card { display:flex; gap:16px; align-items:center; }
        .bd-icon { width:56px; height:56px; flex-shrink:0; border-radius:14px; background:#eceef5; color:#9a9eb5; display:flex; align-items:center; justify-content:center; }
        .bd-icon svg { font-size:30px !important; }
        .bd-card.on .bd-icon { background:#202973; color:#fff; }
        .bd-state { display:inline-block; margin-top:8px; font-size:13px; font-weight:700; color:#7a7f99; }
        .bd-card.on .bd-state { color:#1b6b2a; }
      `}</style>
      <div className="bd-wrap">
        <span className="bd-tag"><StarIcon fontSize="small" />Achievements</span>
        <h1><EmojiEventsIcon style={{ fontSize: 36 }} />My badges</h1>
        <p>Earn badges by completing lessons, passing quizzes and more.</p>
        <div className="bd-stats">
          {totals.map(([n, label, icon]) => <div key={label}>{icon}<b>{n}</b>{label}</div>)}
        </div>
        <div className="bd-grid">
          {allBadges.map(badge => {
            const earned = earnedBadges.includes(badge.id);
            return (
              <div key={badge.id} className={earned ? 'bd-card on' : 'bd-card'}>
                <div className="bd-icon">{badge.icon}</div>
                <div>
                  <h3>{badge.name}</h3>
                  <p>{badge.description}</p>
                  <span className="bd-state">{earned ? 'Earned' : 'Locked'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Badges;