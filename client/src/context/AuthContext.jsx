import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lostlink-user')) || null;
    } catch {
      return null;
    }
  });

  const value = useMemo(() => ({
    user,
    setSession(nextUser, token) {
      localStorage.setItem('lostlink-token', token);
      localStorage.setItem('lostlink-user', JSON.stringify(nextUser));
      setUser(nextUser);
    },
    signOut() {
      localStorage.removeItem('lostlink-token');
      localStorage.removeItem('lostlink-user');
      setUser(null);
    },
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
