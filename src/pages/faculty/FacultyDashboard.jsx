import { Link } from 'react-router-dom';

export default function FacultyDashboard() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Faculty Dashboard</h1>
      <p>Manage classes, mark attendance, and post announcements.</p>
      <Link to="/login">Back to Login</Link>
    </div>
  );
}