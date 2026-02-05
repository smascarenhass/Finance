import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from './services';
import type { User } from './services';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const me = await authService.getMe();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (email: string, password: string) => {
    const { access_token } = await authService.login(email, password);
    if (access_token) authService.setToken(access_token);
    await loadUser();
  }, [loadUser]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await authService.register(name, email, password);
    const { access_token } = await authService.login(email, password);
    authService.setToken(access_token);
    await loadUser();
  }, [loadUser]);

  const logout = useCallback(() => {
    authService.clearToken();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await authService.getMe();
    setUser(me);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

const defaultAuth: AuthContextType = {
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  refreshUser: async () => {},
};

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) return defaultAuth;
  return ctx;
}
