import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>CampusConnect Login</h1>
      <p>Temporary role shortcuts for testing routes:</p>
      <nav style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
        <Link to="/student">Student Dashboard</Link>
        <Link to="/faculty">Faculty Dashboard</Link>
        <Link to="/admin">Admin Dashboard</Link>
      </nav>
    </div>
  );
}