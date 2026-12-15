import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Student Dashboard</h1>
      <p>View courses, attendance, assignments, and notices.</p>
      <Link to="/login">Back to Login</Link>
    </div>
  );
}