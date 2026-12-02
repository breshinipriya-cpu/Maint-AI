import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../api/client';

const AuthContext = createContext(null);

export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@maintai.com', password: 'Admin123!', role: 'admin', name: 'Elena Vance' },
  technician: { email: 'tech.alex@maintai.com', password: 'Tech123!', role: 'technician', name: 'Alex Rivera' },
  requester: { email: 'requester@maintai.com', password: 'User123!', role: 'requester', name: 'David Miller' }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(() => {
    return localStorage.getItem('maintai_demo_mode') === 'true';
  });

  const toggleDemoMode = () => {
    setDemoMode(prev => {
      const nextVal = !prev;
      localStorage.setItem('maintai_demo_mode', String(nextVal));
      return nextVal;
    });
  };

  // Load existing session on mount
  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('maintai_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiClient.get('/auth/profile');
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          localStorage.removeItem('maintai_token');
          setUser(null);
        }
      } catch (err) {
        console.warn('Session restoration failed:', err.message);
        localStorage.removeItem('maintai_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (email, password) => {
    const data = await apiClient.post('/auth/login', { email, password });
    if (data.success && data.token) {
      localStorage.setItem('maintai_token', data.token);
      setUser(data.user);
      return data.user;
    }
    throw new Error(data.message || 'Login failed');
  };

  const register = async (userData) => {
    const data = await apiClient.post('/auth/register', userData);
    if (data.success && data.token) {
      localStorage.setItem('maintai_token', data.token);
      setUser(data.user);
      return data.user;
    }
    throw new Error(data.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('maintai_token');
    setUser(null);
  };

  const switchDemoRole = async (targetRole) => {
    const account = DEMO_ACCOUNTS[targetRole];
    if (!account) return;
    return await login(account.email, account.password);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        switchDemoRole,
        demoAccounts: DEMO_ACCOUNTS,
        demoMode,
        toggleDemoMode,
        setDemoMode
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
