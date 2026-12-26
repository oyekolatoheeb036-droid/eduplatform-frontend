import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { Alert, Box, Button } from '@mui/material';
import { API } from '../config';

const PRINT_CSS = `
.sheet { font-family: Arial, sans-serif; font-size: 12px; line-height: 1.35; }
.sheet table { width: 100%; border-collapse: collapse; }
.sheet th, .sheet td { border: 1px solid #222; padding: 3px 4px; text-align: center; }
.sheet .left { text-align: left; }
.sheet .vert { writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; margin: 0 auto; min-height: 105px; text-align: left; }
.sheet .line { border-bottom: 1px solid #222; min-height: 22px; }
@media print {
  #root, .no-print { display: none !important; }
  .report-overlay { position: static !important; overflow: visible !important; padding: 0 !important; }
  @page { size: A4; margin: 8mm; }
}`;

const TERMS = { 1: 'First', 2: 'Second', 3: 'Third' };
const round = (n) => Math.round(n * 100) / 100;

function ageFrom(dob) {
  if (!dob) return '';
  const d = new Date(dob);
  const now = new Date();
  const before = now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate());
  return now.getFullYear() - d.getFullYear() - (before ? 1 : 0);
}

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
      const [school, bands, terms, subjects, record, students, signed] = await Promise.all([
        get('/settings'),
        get('/grade-bands'),
        get('/term-settings', { academic_session }),
        get('/subjects'),
        get('/student-records', { student_id, term, academic_session }),
        get('/students'),
        get('/sheet-signatures', { student_id, term, academic_session })
      ]);
      const offered = subjects.filter(s => !student.department || s.departments.includes(student.department));
      const sheets = await Promise.all(offered.map(s =>
        get('/scores', { class_name, subject_id: s.id, term, academic_session })));
      const rows = sheets.map(sh => ({ subject: sh.subject.name, id: sh.subject.id, ...sh.students.find(x => x.student_id === student_id) }));
      const inClass = students.filter(s => (s.class_name || '').toLowerCase() === (class_name || '').toLowerCase()).length;
      setData({ school, bands, record, rows, inClass, signed, term: terms.find(t => t.term === term) });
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

  const { school, bands, record, rows, inClass, signed, term } = data;
  const sorted = [...bands].sort((a, b) => b.min_score - a.min_score);
  const grade = (total) => (total == null ? '' : sorted.find(b => total >= b.min_score)?.grade || '');
  const complete = rows.length > 0 && rows.every(r => r.total != null);
  const obtainable = rows.length * 100;
  const obtained = complete ? round(rows.reduce((n, r) => n + r.total, 0)) : '';
  const percent = complete ? ((obtained / obtainable) * 100).toFixed(1) : '';
  const att = record.attendance;
  const logo = school.logo_url && (school.logo_url.startsWith('/') ? API + school.logo_url : school.logo_url);

  const summary = [
    ['Class', record.class_name],
    ['No. in Class', inClass],
    ['Marks Obtainable', obtainable],
    ['Marks Obtained', obtained],
    ['Percentage (%)', percent],
    ['No. of Times School Opened', att.days_opened],
    ['No. of Times Present', att.days_present],
    ['No. of Times Absent', att.days_absent],
    ['Next Term Begins on', term?.next_term_begins],
    ['Age', ageFrom(student.date_of_birth)]
  ];
  const scoreRows = [
    ['Cont. Assessment Score', school.ca_max, r => r.ca_score],
    ['Examination Score', school.exam_max, r => r.exam_score],
    ['Weighted Average', 100, r => r.total],
    ['Grade', '', r => grade(r.total)],
    ["Teacher's Signature", '', r => signed.subjects[r.id] && <img src={signed.subjects[r.id]} alt="signature" style={{ maxWidth: 48, maxHeight: 28 }} />]
  ];

  return (
    <>
      {button}
      {createPortal(
        <Box className="report-overlay" sx={{ position: 'fixed', inset: 0, zIndex: 2000, overflow: 'auto', background: '#fff', color: '#000', p: 2 }}>
          <style>{PRINT_CSS}</style>
          <Box className="no-print" sx={{ maxWidth: 730, mx: 'auto', mb: 2 }}>
            <Button variant="contained" onClick={() => window.print()}>Print or save as PDF</Button>
            <Button onClick={() => setData(null)} sx={{ ml: 1 }}>Close</Button>
          </Box>
          <div className="sheet" style={{ maxWidth: 730, margin: '0 auto' }}>
            <div style={{ textAlign: 'center' }}>
              {logo && <img src={logo} alt="" style={{ height: 70 }} />}
              <h2 style={{ margin: '4px 0' }}>{school.name}</h2>
              <div>{school.motto}</div>
            </div>
            <p><strong>CONTINUOUS ACADEMIC ASSESSMENT REPORT SHEET FOR:</strong> {TERMS[record.term]} Term, {record.academic_session}</p>
            <p>Name: <strong>{student.name}</strong></p>
            <p>Admission No: <strong>{student.admission_no}</strong></p>
            <table>
              <thead><tr>{summary.map(([h]) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody><tr>{summary.map(([h, v]) => <td key={h}>{v}</td>)}</tr></tbody>
            </table>

            <h4 style={{ margin: '12px 0 6px' }}>PERFORMANCE IN SUBJECT</h4>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <table style={{ flex: 1, width: 'auto' }}>
                <thead>
                  <tr>
                    <th></th>
                    <th><div className="vert">Marks Obtainable</div></th>
                    {rows.map(r => <th key={r.subject}><div className="vert">{r.subject}</div></th>)}
                  </tr>
                </thead>
                <tbody>
                  {scoreRows.map(([label, max, value]) => (
                    <tr key={label} style={{ height: 32 }}>
                      <th className="left">{label}</th>
                      <td>{max}</td>
                      {rows.map(r => <td key={r.subject}>{value(r)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ width: 190 }}>
                <strong>SCALE</strong>
                {[...scale].sort((a, b) => b.value - a.value).map(l => (
                  <div key={l.value}>{l.value} {l.label} ({l.code})</div>
                ))}
                <strong style={{ display: 'block', marginTop: 12 }}>GRADE</strong>
                {sorted.map((b, i) => (
                  <div key={b.min_score}>{b.min_score}-{i === 0 ? 100 : sorted[i - 1].min_score - 1} {b.remark} ({b.grade})</div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginTop: 16, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                {record.comments.map((c, i) => (
                  <div key={c.slot_id} style={{ marginBottom: 14 }}>
                    <strong>{c.label}'s Comment{i === record.comments.length - 1 ? ', Signature and Stamp' : ' and Signature'}:</strong>
                    <div className="line">{c.comment}</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, minHeight: 36 }}>
                      <span>Signature{i === record.comments.length - 1 ? ' and Stamp' : ''}:</span>
                      <span style={{ flex: 1, borderBottom: '1px solid #222' }}>
                        {signed.comments[c.slot_id] && <img src={signed.comments[c.slot_id]} alt="signature" style={{ maxHeight: 34, maxWidth: 140, display: 'block' }} />}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <table style={{ width: 340 }}>
                <thead><tr><th className="left">AFFECTIVE AREAS</th>{[5, 4, 3, 2, 1].map(v => <th key={v}>{v}</th>)}</tr></thead>
                <tbody>
                  {record.ratings.map(t => (
                    <tr key={t.trait_id}>
                      <td className="left">{t.name}</td>
                      {[5, 4, 3, 2, 1].map(v => <td key={v} style={{ width: 28 }}>{t.rating === v ? '✓' : ''}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Box>,
        document.body
      )}
    </>
  );
}

export default ReportSheet;
