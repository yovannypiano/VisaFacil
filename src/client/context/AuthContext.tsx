import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  accountType: 'PERSONAL' | 'AGENCY';
  emailVerified: boolean;
  verificationToken?: string | null;
}

export interface AgencyMembership {
  id: string;
  agencyId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'AGENT' | 'REVIEWER';
  active: boolean;
  agency: {
    id: string;
    name: string;
    contactEmail: string;
    contactPhone?: string;
    retentionDays: number;
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  memberships: AgencyMembership[];
  loading: boolean;
  loginWithToken: (token: string, user: AuthUser, memberships?: AgencyMembership[]) => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [memberships, setMemberships] = useState<AgencyMembership[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshProfile = async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setMemberships([]);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest<{ user: AuthUser; memberships: AgencyMembership[] }>('/api/auth/me');
      setUser(data.user);
      setMemberships(data.memberships || []);
    } catch {
      setStoredToken(null);
      setUser(null);
      setMemberships([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const loginWithToken = (token: string, loggedUser: AuthUser, userMemberships: AgencyMembership[] = []) => {
    setStoredToken(token);
    setUser(loggedUser);
    setMemberships(userMemberships);
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore error on logout
    }
    setStoredToken(null);
    setUser(null);
    setMemberships([]);
  };

  return (
    <AuthContext.Provider value={{ user, memberships, loading, loginWithToken, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}
