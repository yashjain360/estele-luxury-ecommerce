import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot';
  openAuthModal: (tab?: 'login' | 'register' | 'forgot') => void;
  closeAuthModal: () => void;
  login: (email: string, pass: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; phone?: string }) => Promise<void>;
  googleLogin: (payload: { name: string; email: string; google_id?: string; avatar?: string }) => Promise<void>;
  setSession: (user: User, token?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('estele_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('estele_token'));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'forgot'>('login');

  useEffect(() => {
    if (user) {
      localStorage.setItem('estele_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('estele_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('estele_token', token);
    } else {
      localStorage.removeItem('estele_token');
    }
  }, [token]);

  const openAuthModal = (tab: 'login' | 'register' | 'forgot' = 'login') => {
    if (user) return; // Already authenticated, no login modal should appear
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  const login = async (email: string, pass: string) => {
    const res = await api.login(email, pass);
    if (res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      setIsAuthModalOpen(false);
    }
  };

  const register = async (payload: { name: string; email: string; password: string; phone?: string }) => {
    const res = await api.register(payload);
    if (res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      setIsAuthModalOpen(false);
    }
  };

  const googleLogin = async (payload: { name: string; email: string; google_id?: string; avatar?: string }) => {
    const res = await api.googleLogin(payload);
    if (res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      setIsAuthModalOpen(false);
    }
  };

  const setSession = (newUser: User, newToken?: string) => {
    setUser(newUser);
    if (newToken) setToken(newToken);
    setIsAuthModalOpen(false);
    localStorage.setItem('estele_user', JSON.stringify(newUser));
    if (newToken) localStorage.setItem('estele_token', newToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthModalOpen(false);
    localStorage.removeItem('estele_user');
    localStorage.removeItem('estele_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        googleLogin,
        setSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
