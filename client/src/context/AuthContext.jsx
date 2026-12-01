import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export const DEMO_PERSONAS = {
  CITIZEN: {
    email: 'citizen@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'CITIZEN',
    label: 'नागरिक / Citizen (राहुल वर्मा - राजनगर एक्सटेंशन)',
    desc: 'समस्या दर्ज़ करें, लाइव लोकेशन, शिकायत ट्रैक करें',
  },
  STAFF: {
    email: 'officer.pwd@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'STAFF',
    label: 'अधिकारी / PWD Staff (Er. आलोक शर्मा - कवि नगर ज़ोन)',
    desc: 'मौके पर मरम्मत, निस्तारण फोटोग्राफ अपलोड, स्टेटस अपडेट',
  },
  ADMIN: {
    email: 'admin@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'ADMIN',
    label: 'नगर निगम कंट्रोल रूम / Admin (नवयुग मार्केट मुख्यालय)',
    desc: 'विभाग व अधिकारी को शिकायत प्रेषण, डुप्लीकेट शिकायत एकत्रीकरण',
  },
  SUPER_ADMIN: {
    email: 'commissioner@ghaziabad.gov.in',
    password: 'Password123!',
    role: 'SUPER_ADMIN',
    label: 'नगर आयुक्त / Municipal Commissioner (GNN)',
    desc: 'ज़ोनवार प्रगति रिपोर्ट, विभाग प्रदर्शन समीक्षा व नीतिगत नियंत्रण',
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('civicpulse_token');
    if (token) {
      api.getMe()
        .then((res) => {
          if (res.success && res.data) {
            setUser(res.data);
          } else {
            localStorage.removeItem('civicpulse_token');
            setUser(null);
          }
        })
        .catch(() => {
          localStorage.removeItem('civicpulse_token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    if (res.success && res.data) {
      localStorage.setItem('civicpulse_token', res.data.accessToken);
      if (res.data.refreshToken) {
        localStorage.setItem('civicpulse_refresh', res.data.refreshToken);
      }
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.message || 'Login failed');
  };

  const register = async (userData) => {
    const res = await api.register(userData);
    if (res.success && res.data) {
      localStorage.setItem('civicpulse_token', res.data.accessToken);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const logout = () => {
    const refresh = localStorage.getItem('civicpulse_refresh');
    if (refresh) api.logout(refresh).catch(() => {});
    localStorage.removeItem('civicpulse_token');
    localStorage.removeItem('civicpulse_refresh');
    setUser(null);
  };

  const switchPersona = async (personaKey) => {
    const persona = DEMO_PERSONAS[personaKey];
    if (!persona) return;
    return await login(persona.email, persona.password);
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
        switchPersona,
        DEMO_PERSONAS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
