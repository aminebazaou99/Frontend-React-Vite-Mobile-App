import React, { useEffect, useState, useCallback } from 'react';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types';
import * as authApi from '../api/auth.api';
import { getMyProfile } from '../api/user.api';
import {
  setAccessToken,
  setRefreshToken,
  getRefreshToken,
  setCachedUser,
  clearAllAuthData,
} from '../utils/tokenStorage';
import { onForcedLogout } from '../api/client';
import { AuthContext, type AuthContextValue } from './auth-context';
import type { User } from '../types';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistAuth = useCallback((response: AuthResponse) => {
    setAccessToken(response.accessToken, response.expiresIn);
    setRefreshToken(response.refreshToken);
    setCachedUser(response.user);
    setUser(response.user);
  }, []);

  // ── Bootstrap on app load ──────────────────────────────────────────────
  // Access tokens live in memory only, so a full page reload always loses
  // them. We rely on the refresh token in sessionStorage (if present) to
  // silently re-authenticate via the request/response interceptors.
  useEffect(() => {
    async function bootstrap() {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        // No access token in memory yet (lost on reload by design), so this
        // first call returns 401 — the response interceptor automatically
        // calls /auth/refresh using the refreshToken from sessionStorage,
        // retries this request, and resolves transparently if valid.
        const profile = await getMyProfile();
        setUser(profile.data ?? null);
        if (profile.data) setCachedUser(profile.data);
      } catch {
        // Refresh token invalid/expired — require a fresh login.
        clearAllAuthData();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    bootstrap();
  }, []);

  // ── Listen for forced logout (refresh failed) ───────────────────────────
  useEffect(() => {
    const unsubscribe = onForcedLogout(() => {
      setUser(null);
    });
    return unsubscribe;
  }, []);

  const login = useCallback(
    async (data: LoginRequest) => {
      const res = await authApi.login({
        ...data,
        deviceName: `${navigator.platform} - ${navigator.userAgent.split(' ').slice(-1)[0]}`,
      });
      if (!res.data) throw new Error('No data in login response');
      persistAuth(res.data);
    },
    [persistAuth]
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      const res = await authApi.register(data);
      if (!res.data) throw new Error('No data in register response');
      persistAuth(res.data);
    },
    [persistAuth]
  );

  const logout = useCallback(async () => {
    try {
      const refreshToken = getRefreshToken();
      await authApi.logout(refreshToken ?? undefined);
    } catch {
      // proceed with local cleanup regardless of server response
    } finally {
      clearAllAuthData();
      setUser(null);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAllDevices();
    } catch {
      // proceed
    } finally {
      clearAllAuthData();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await getMyProfile();
      if (res.data) {
        setUser(res.data);
        setCachedUser(res.data);
      }
    } catch {
      // silently ignore — caller can check `user` state
    }
  }, []);

  const value: AuthContextValue = {
    user,
    isLoading,
    isLoggedIn: !!user,
    login,
    register,
    logout,
    logoutAll,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
