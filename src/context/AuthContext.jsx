import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('campusconnect_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = ({ email, password, role }) => {
    if (!email.trim() || !password.trim()) {
      return { success: false, message: 'Please enter both email and password.' };
    }

    if (password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters.' };
    }

    // Temporary local auth (will connect to Express + PostgreSQL API later)
    const userData = {
      name: email.split('@')[0],
      email,
      role,
    };

    localStorage.setItem('campusconnect_user', JSON.stringify(userData));
    setUser(userData);
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem('campusconnect_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}