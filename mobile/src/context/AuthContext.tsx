import React, { createContext, useContext, useState } from 'react';

export interface MobileUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: MobileUser | null;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  switchDemoUser: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: async () => {},
  logout: () => {},
  switchDemoUser: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<MobileUser | null>({
    id: 'usr-citizen-001',
    fullName: 'Aarav Sharma',
    email: 'citizen@civicpulse.org',
    role: 'CITIZEN',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  });

  const login = async (email: string, pass: string) => {
    setUser({
      id: 'usr-citizen-001',
      fullName: 'Aarav Sharma',
      email: email || 'citizen@civicpulse.org',
      role: 'CITIZEN',
    });
  };

  const logout = () => {
    setUser(null);
  };

  const switchDemoUser = () => {
    setUser({
      id: 'usr-citizen-001',
      fullName: 'Aarav Sharma',
      email: 'citizen@civicpulse.org',
      role: 'CITIZEN',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
