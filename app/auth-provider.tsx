"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

type AuthContextType = {
  isAuthenticated: boolean;
  loading: boolean;
  login: (password: string) => Promise<void>;
  setPassword: (password: string) => Promise<void>;
  logout: () => void;
  hasStoredPassword: () => boolean;
};

const STORAGE_KEY = "mi-web_password";
const SESSION_KEY = "mi-web_session";
export const LOGOUT_NOTICE_KEY = "mi-web_logout_notice";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const hasStoredPassword = useCallback((): boolean => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem(STORAGE_KEY);
  }, []);

  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    setIsAuthenticated(session === "authenticated");
    setLoading(false);
  }, []);

  const login = useCallback(async (password: string): Promise<void> => {
    setLoading(true);
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      localStorage.setItem(STORAGE_KEY, password);
      localStorage.setItem(SESSION_KEY, "authenticated");
      setIsAuthenticated(true);
      setLoading(false);
      return;
    }

    if (stored === password) {
      localStorage.setItem(SESSION_KEY, "authenticated");
      setIsAuthenticated(true);
      setLoading(false);
      return;
    }

    setLoading(false);
    throw new Error("Contraseña incorrecta");
  }, []);

  const setPassword = useCallback(async (password: string): Promise<void> => {
    setLoading(true);
    localStorage.setItem(STORAGE_KEY, password);
    localStorage.setItem(SESSION_KEY, "authenticated");
    setIsAuthenticated(true);
    setLoading(false);
  }, []);

  const logout = useCallback((): void => {
    localStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
    window.location.pathname = "/login";
  }, []);

  if (loading) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, loading, login, setPassword, logout, hasStoredPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}