import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { Alert, Box, Button } from '@mui/material';
import { API } from '../config';

const PRINT_CSS = `
.sheet table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 13px; }
.sheet th, .sheet td { border: 1px solid #333; padding: 4px 6px; text-align: left; }
.sheet h3 { margin: 10px 0 6px; font-size: 15px; }
@media print {
  #root, .no-print { display: none !important; }
  .report-overlay { position: static !important; overflow: visible !important; padding: 0 !important; }
  @page { size: A4; margin: 10mm; }
}`;

function ReportSheet({ schoolId, rec, student, scale }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const base = `${API}/api/school-report/${schoolId}`;
  const get = (path, params) => axios.get(base + path, {
    headers: { Authorization: 'Bearer ' + localStorage.getItem('token') }, params
  }).then(res => res.data);

  const open = async () => {
    setError('');
    setBusy(true);
    const { term, academic_session, class_name, student_id } = rec;
    try {
      const [school, bands, terms, subjects, record] = await Promise.all([
        get('/settings'),
        get('/grade-bands'),
        get('/term-settings', { academic_session }),
        get('/subjects'),
        get('/student-records', { student_id, term, academic_session })
      ]);
      const offered = subjects.filter(s => !student.department || s.departments.includes(student.department));
      const sheets = await Promise.all(offered.map(s =>
        get('/scores', { class_name, subject_id: s.id, term, academic_session })));
      const rows = sheets
        .map(sh => ({ subject: sh.subject.name, ...sh.students.find(x => x.student_id === student_id) }))
        .filter(r => r.ca_score != null || r.theory_score != null || r.total != null || r.objective_score > 0);
      setData({ school, bands, record, rows, term: terms.find(t => t.term === term) });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.');
    }
    setBusy(false);
  };

  const button = (
    <>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Button variant="outlined" onClick={open} disabled={busy} sx={{ mb: 2 }}>
        {busy ? 'Preparing...' : 'View report sheet'}
      </Button>
    </>
  );
  if (!data) return button;

  const { school, bands, record, rows, term } = data;
  const sorted = [...bands].sort((a, b) => b.min_score - a.min_score);
  const grade = (total) => (total == null ? null : sorted.find(b => total >= b.min_score));
  const totals = rows.filter(r => r.total != null);
  const average = totals.length ? (totals.reduce((n, r) => n + r.total, 0) / totals.length).toFixed(1) : '-';
  const dash = (v) => v ?? '-';
  const logo = school.logo_url && (school.logo_url.startsWith('/') ? API + school.logo_url : school.logo_url);
  const att = record.attendance;

  return (
    <>
      {button}
      {createPortal(
        <Box className="report-overlay" sx={{ position: 'fixed', inset: 0, zIndex: 2000, overflow: 'auto', background: '#fff', color: '#000', p: 2 }}>
          <style>{PRINT_CSS}</style>
          <Box className="no-print" sx={{ maxWidth: 760, mx: 'auto', mb: 2 }}>
            <Button variant="contained" onClick={() => window.print()}>Print or save as PDF</Button>
            <Button onClick={() => setData(null)} sx={{ ml: 1 }}>Close</Button>
          </Box>
          <Box className="sheet" sx={{ maxWidth: 760, mx: 'auto', fontFamily: "'Inter', sans-serif" }}>
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              {logo && <img src={logo} alt="" style={{ height: 70 }} />}
              <h2 style={{ margin: 4 }}>{school.name}</h2>
              <div>{school.motto}</div>
              <h3>Report sheet: term {record.term}, {record.academic_session}</h3>
            </Box>
            <table><tbody>
              <tr><th>Name</th><td>{student.name}</td><th>Class</th><td>{record.class_name}</td></tr>
              <tr><th>Admission no</th><td>{dash(student.admission_no)}</td><th>Date of birth</th><td>{dash(student.date_of_birth)}</td></tr>
              <tr><th>Days opened</th><td>{dash(att.days_opened)}</td><th>Days present</th><td>{dash(att.days_present)}</td></tr>
            </tbody></table>
            <table>
              <thead><tr><th>Subject</th><th>CA ({school.ca_max})</th><th>Exam ({school.exam_max})</th><th>Total</th><th>Grade</th><th>Remark</th></tr></thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.subject}>
                    <td>{r.subject}</td><td>{dash(r.ca_score)}</td><td>{dash(r.exam_score)}</td><td>{dash(r.total)}</td>
                    <td>{dash(grade(r.total)?.grade)}</td><td>{dash(grade(r.total)?.remark)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div><strong>Average:</strong> {average}</div>
            {record.ratings.length > 0 && (
              <>
                <h3>Ratings</h3>
                <table><tbody>
                  {record.ratings.map(t => (
                    <tr key={t.trait_id}><td>{t.name}</td><td>{dash(t.rating)} {scale.find(l => l.value === t.rating)?.label}</td></tr>
                  ))}
                </tbody></table>
              </>
            )}
            {record.comments.map(c => (
              <p key={c.slot_id}><strong>{c.label}:</strong> {c.comment || ''}</p>
            ))}
            {term?.next_term_begins && <p><strong>Next term begins:</strong> {term.next_term_begins}</p>}
          </Box>
        </Box>,
        document.body
      )}
    </>
  );
}

export default ReportSheet;
