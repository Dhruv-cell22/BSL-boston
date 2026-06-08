import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('fab_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem('fab_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.profile();
      setUser(data.data);
      localStorage.setItem('fab_user', JSON.stringify(data.data));
    } catch {
      localStorage.removeItem('fab_token');
      localStorage.removeItem('fab_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const login = async (email, password, rememberMe) => {
    const { data } = await authAPI.login({ email, password, rememberMe });
    localStorage.setItem('fab_token', data.data.token);
    localStorage.setItem('fab_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = () => {
    localStorage.removeItem('fab_token');
    localStorage.removeItem('fab_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
