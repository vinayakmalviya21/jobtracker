import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/authApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('jobtrackr_token'));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('jobtrackr_token');
    localStorage.removeItem('jobtrackr_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    async function loadUser() {
      const storedToken = localStorage.getItem('jobtrackr_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const userData = await authApi.getCurrentUser();
        setUser(userData);
      } catch (err) {
        logout();
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [logout]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    localStorage.setItem('jobtrackr_token', data.token);
    localStorage.setItem('jobtrackr_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    localStorage.setItem('jobtrackr_token', data.token);
    localStorage.setItem('jobtrackr_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}
