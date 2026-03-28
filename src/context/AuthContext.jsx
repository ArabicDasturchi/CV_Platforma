import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5005';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedCvs, setSavedCvs] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('cvpro_token');
    const userData = localStorage.getItem('cvpro_user');
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
        fetchCvs(token);
      } catch { /* invalid data */ }
    }
    setLoading(false);
  }, []);

  const fetchCvs = async (token) => {
    try {
      const res = await fetch(`${API_URL}/api/cvs`, {
        headers: { 'Authorization': `Bearer ${token || localStorage.getItem('cvpro_token')}` }
      });
      const data = await res.json();
      if (data.success) setSavedCvs(data.cvs);
    } catch (err) { console.error('CV fetch error:', err); }
  };

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('cvpro_token', data.token);
      localStorage.setItem('cvpro_user', JSON.stringify(data.user));
      setUser(data.user);
      fetchCvs(data.token);
    }
    return data;
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${API_URL}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return await res.json();
  };

  const googleLogin = async (userInfo) => {
    const res = await fetch(`${API_URL}/api/google-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userInfo)
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('cvpro_token', data.token);
      localStorage.setItem('cvpro_user', JSON.stringify(data.user));
      setUser(data.user);
      fetchCvs(data.token);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('cvpro_token');
    localStorage.removeItem('cvpro_user');
    setUser(null);
    setSavedCvs([]);
  };

  const saveCv = async (cvData) => {
    const token = localStorage.getItem('cvpro_token');
    const res = await fetch(`${API_URL}/api/cvs`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(cvData)
    });
    const data = await res.json();
    if (data.success) {
      fetchCvs(token);
    }
    return data;
  };

  const deleteCv = async (cvId) => {
    const token = localStorage.getItem('cvpro_token');
    const res = await fetch(`${API_URL}/api/cvs/${cvId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      fetchCvs(token);
    }
    return data;
  };

  const generateAI = async (title, keywords) => {
    const res = await fetch(`${API_URL}/api/ai-magic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, keywords })
    });
    return await res.json();
  };

  return (
    <AuthContext.Provider value={{ 
      user, loading, savedCvs,
      login, register, googleLogin, logout,
      saveCv, deleteCv, fetchCvs, generateAI
    }}>
      {children}
    </AuthContext.Provider>
  );
};
