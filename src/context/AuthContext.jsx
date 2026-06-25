import React, { createContext, useState, useContext, useEffect } from 'react';
import { api, tokenStorage } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = tokenStorage.getUser();
    const savedToken = tokenStorage.getToken();
    if (savedUser && savedToken) {
      setUser(savedUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await api.post('/auth/login', { email, password });
      tokenStorage.setToken(data.token);
      tokenStorage.setUser(data.user);
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw error;
    }
  };

  const register = async (name, email, password, address) => {
    try {
      const data = await api.post('/auth/register', { name, email, password, address });
      tokenStorage.setToken(data.token);
      tokenStorage.setUser(data.user);
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      return await api.post('/auth/change-password', { oldPassword, newPassword });
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
