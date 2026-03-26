import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { apiClient, API } from '../api';

// ─── Types ───

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  status: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<AuthUser>) => void;
  refreshProfile: () => Promise<void>;
}

// ─── Storage helpers ───

function getStorage(): Storage {
  // If remembered, use localStorage (persists). Otherwise sessionStorage (closes with tab).
  return localStorage.getItem('remember_session') === 'true' ? localStorage : sessionStorage;
}

function saveAuth(token: string, user: AuthUser, remember: boolean) {
  if (remember) {
    localStorage.setItem('remember_session', 'true');
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('remember_session');
    sessionStorage.setItem('access_token', token);
    sessionStorage.setItem('user', JSON.stringify(user));
  }
}

function loadAuth(): { token: string | null; user: AuthUser | null } {
  // Check localStorage first (remember me), then sessionStorage
  const lsToken = localStorage.getItem('access_token');
  const lsUser = localStorage.getItem('user');
  if (lsToken && lsUser) {
    try { return { token: lsToken, user: JSON.parse(lsUser) }; } catch { /* ignore */ }
  }

  const ssToken = sessionStorage.getItem('access_token');
  const ssUser = sessionStorage.getItem('user');
  if (ssToken && ssUser) {
    try { return { token: ssToken, user: JSON.parse(ssUser) }; } catch { /* ignore */ }
  }

  return { token: null, user: null };
}

function clearAuth() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user');
  localStorage.removeItem('remember_session');
  sessionStorage.removeItem('access_token');
  sessionStorage.removeItem('user');
}

// ─── Context ───

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// ─── Provider ───

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load on mount
  useEffect(() => {
    const stored = loadAuth();
    if (stored.token && stored.user) {
      setToken(stored.token);
      setUser(stored.user);
    }
    setIsLoading(false);
  }, []);

  // Login
  const login = useCallback(async (email: string, password: string, remember = false) => {
    const { data } = await apiClient.post(API.AUTH.LOGIN, { email, password });

    const authUser: AuthUser = data.user;
    const authToken: string = data.access_token;

    saveAuth(authToken, authUser, remember);
    setToken(authToken);
    setUser(authUser);
  }, []);

  // Logout
  const logout = useCallback(() => {
    clearAuth();
    setToken(null);
    setUser(null);
  }, []);

  // Update user locally (after profile edit)
  const updateUser = useCallback((data: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      const storage = getStorage();
      storage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Refresh profile from server
  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await apiClient.get(API.AUTH.PROFILE);
      const authUser: AuthUser = {
        id: data._id || data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        photo: data.photo,
        status: data.status,
      };
      const storage = getStorage();
      storage.setItem('user', JSON.stringify(authUser));
      setUser(authUser);
    } catch {
      // Keep existing data if fetch fails
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
        updateUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
