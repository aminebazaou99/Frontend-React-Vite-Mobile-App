import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import {
  getAccessToken,
  setAccessToken,
  isAccessTokenExpired,
  getRefreshToken,
  setRefreshToken,
  clearAllAuthData,
} from '../utils/tokenStorage';

// ─── Base URL ───────────────────────────────────────────────────────────────
// Configure via .env: VITE_API_URL=http://localhost:8080
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8088';
export const API_BASE = `${BASE_URL}/api/v1`;

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── Refresh queue (prevents multiple simultaneous refresh calls) ──────────

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  refreshQueue = [];
}

// ─── Forced-logout event (consumed by AuthContext) ──────────────────────────

type Listener = () => void;
const logoutListeners: Listener[] = [];

export function onForcedLogout(listener: Listener): () => void {
  logoutListeners.push(listener);
  return () => {
    const idx = logoutListeners.indexOf(listener);
    if (idx >= 0) logoutListeners.splice(idx, 1);
  };
}

function emitForcedLogout() {
  logoutListeners.forEach((l) => l());
}

// ─── Token refresh call (separate raw axios instance — avoids interceptor loop) ──

async function performTokenRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await axios.post<{
      data: { accessToken: string; refreshToken: string; expiresIn: number };
    }>(`${API_BASE}/auth/refresh`, { refreshToken });

    const { accessToken, refreshToken: newRefreshToken, expiresIn } = response.data.data;
    setAccessToken(accessToken, expiresIn);
    setRefreshToken(newRefreshToken); // rotation: old token is now invalid server-side
    return accessToken;
  } catch {
    return null;
  }
}

// ─── REQUEST interceptor — attach Bearer token, refresh if near expiry ─────

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Never attach auth header to the public auth endpoints
    const isPublicAuthRoute =
      config.url?.includes('/auth/login') ||
      config.url?.includes('/auth/register') ||
      config.url?.includes('/auth/refresh') ||
      config.url?.includes('/auth/forgot-password') ||
      config.url?.includes('/auth/reset-password') ||
      config.url?.includes('/auth/verify-email');

    if (isPublicAuthRoute) return config;

    let token = getAccessToken();

    if (token && isAccessTokenExpired()) {
      token = await performTokenRefresh();
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ─── RESPONSE interceptor — handle 401 with single retry after refresh ─────

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(apiClient(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const newToken = await performTokenRefresh();
        if (!newToken) throw new Error('Refresh failed');

        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAllAuthData();
        emitForcedLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
