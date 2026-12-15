import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function FacultyDashboard() {
  const { user } = useAuth();

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <Navbar />
      <main style={{ padding: '2rem' }}>
        <h1>Welcome, Prof. {user?.name}</h1>
        <p>Faculty Dashboard: Manage your classes, mark attendance, and post announcements.</p>
      </main>
    </div>
  );
}