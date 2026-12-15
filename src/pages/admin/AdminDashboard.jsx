import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <Navbar />
      <main style={{ padding: '2rem' }}>
        <h1>Welcome, {user?.name} (Admin)</h1>
        <p>Admin Dashboard: Manage student and faculty accounts, departments, and courses.</p>
      </main>
    </div>
  );
}