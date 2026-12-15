import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <Navbar />
      <main style={{ padding: '2rem' }}>
        <h1>Welcome, {user?.name}</h1>
        <p>Student Dashboard: View your enrolled courses, attendance, and campus notices.</p>
      </main>
    </div>
  );
}