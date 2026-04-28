import { createContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const raw = localStorage.getItem('ocms_auth');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (auth) {
      localStorage.setItem('ocms_auth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('ocms_auth');
    }
  }, [auth]);

  const login = async (payload) => {
    const response = await api.post('/api/auth/login', payload);
    const nextAuth = { user: response.data, token: response.data.token };
    setAuth(nextAuth);
    return response.data;
  };

  const register = async (payload) => {
    await api.post('/api/auth/register', payload);
  };

  const logout = () => setAuth(null);

  const value = useMemo(() => ({
    auth,
    user: auth?.user || null,
    token: auth?.token || null,
    isAuthenticated: Boolean(auth?.token),
    login,
    register,
    logout,
  }), [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
