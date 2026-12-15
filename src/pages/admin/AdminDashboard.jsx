import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Admin Dashboard</h1>
      <p>Manage students, faculty accounts, departments, and courses.</p>
      <Link to="/login">Back to Login</Link>
    </div>
  );
}
