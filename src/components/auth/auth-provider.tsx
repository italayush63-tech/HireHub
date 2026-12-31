"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as authApi from "@/lib/auth-api";
import type { AuthUser, LoginCredentials } from "@/types/auth";

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<string>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const authVersion = useRef(0);

  useEffect(() => {
    const versionAtStart = authVersion.current;
    authApi.refreshSession()
      .then((session) => {
        if (versionAtStart === authVersion.current) {
          setUser(session.user);
          setAccessToken(session.accessToken);
        }
      })
      .catch(() => {
        if (versionAtStart === authVersion.current) {
          setUser(null);
          setAccessToken(null);
        }
      })
      .finally(() => {
        if (versionAtStart === authVersion.current) {
          setIsLoading(false);
        }
      });
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    authVersion.current += 1;
    try {
      const session = await authApi.login(credentials);
      setUser(session.user);
      setAccessToken(session.accessToken);
      return session.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    authVersion.current += 1;
    await authApi.logout();
    setUser(null);
    setAccessToken(null);
    setIsLoading(false);
  }, []);

  const refreshAccessToken = useCallback(async () => {
    try {
      const session = await authApi.refreshSession();
      setUser(session.user);
      setAccessToken(session.accessToken);
      setIsLoading(false);
      return session.accessToken;
    } catch (error) {
      setUser(null);
      setAccessToken(null);
      setIsLoading(false);
      throw error;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, isLoading, login, logout, refreshAccessToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
