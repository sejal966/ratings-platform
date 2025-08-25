import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {jwtDecode} from 'jwt-decode';
import api from '../lib/api';

type Role = 'admin' | 'user' | 'store_owner';
type User = { id: number; name: string; email: string; role: Role };

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; address: string; password: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({} as any);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);

  // Hydrate user from token or /auth/me
  useEffect(() => {
    const hydrate = async () => {
      try {
        if (token) {
          // Try decode for role quickly
          const payload: any = jwtDecode(token);
          const id = payload?.sub;
          const role = payload?.role;
          // Ask backend for me (ensures token valid)
          const res = await api.get('/auth/me');
          setUser({ id: res.data.id, name: '', email: '', role });
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
        localStorage.removeItem('token');
        setToken(null);
      }
    };
    hydrate();
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.access_token);
    setToken(res.data.access_token);
    // Optional: set user basic info returned by login
    const u = res.data.user as User;
    setUser(u);
  };

  const register = async (data: { name: string; email: string; address: string; password: string }) => {
    await api.post('/auth/register', data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, login, register, logout }), [user, token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
