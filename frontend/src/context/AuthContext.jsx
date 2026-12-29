import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

const savedUser = () => {
  try {
    return localStorage.getItem('token') && JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(savedUser);
  const [ended, setEnded] = useState(false);

  const enter = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setEnded(false);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  useEffect(() => {
    const onEnd = () => {
      logout();
      setEnded(true);
    };
    window.addEventListener('session-ended', onEnd);
    return () => window.removeEventListener('session-ended', onEnd);
  }, []);

  const value = {
    user,
    ended,
    login: async (email, password) => enter(await api.login({ email, password })),
    register: async (name, email, password) => enter(await api.register({ name, email, password })),
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
