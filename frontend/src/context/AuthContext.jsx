import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API = axios.create({ baseURL: 'http://localhost:5000' });

export function AuthProvider({ children }) {
  const stored = () => {
    try { return JSON.parse(localStorage.getItem('nova_user')); } catch { return null; }
  };

  const [user, setUser]   = useState(stored);
  const [token, setToken] = useState(() => localStorage.getItem('nova_token') || null);

  /* Attach token to every request */
  API.interceptors.request.use(cfg => {
    const t = localStorage.getItem('nova_token');
    if (t) cfg.headers.Authorization = `Bearer ${t}`;
    return cfg;
  });

  const persist = (tok, usr) => {
    localStorage.setItem('nova_token', tok);
    localStorage.setItem('nova_user', JSON.stringify(usr));
    setToken(tok);
    setUser(usr);
  };

  const login = useCallback(async (email, password) => {
    const { data } = await API.post('/api/auth/login', { email, password });
    persist(data.token, data.user);
    return data.user;
  }, []);

  const signup = useCallback(async (name, email, password) => {
    const { data } = await API.post('/api/auth/signup', { name, email, password });
    persist(data.token, data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nova_token');
    localStorage.removeItem('nova_user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export { API };
