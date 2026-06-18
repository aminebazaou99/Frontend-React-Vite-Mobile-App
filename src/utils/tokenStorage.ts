/**
 * ── Token storage strategy ──────────────────────────────────────────────────
 *
 * SECURITY NOTE — read before changing this file:
 *
 * The backend currently returns both the access token AND refresh token in
 * the JSON response body (designed to also serve mobile clients via
 * SecureStore, which IS safe on-device). For a web browser, the safest
 * possible pattern is:
 *
 *   - Access token  → kept in memory only (this module, a JS variable)
 *   - Refresh token  → should be an httpOnly, Secure, SameSite=Strict cookie
 *                      set directly by the backend so client-side JS can
 *                      never read it (full XSS-proof for the long-lived token)
 *
 * Until the backend is updated to set the refresh token as an httpOnly
 * cookie, this module stores the refresh token in sessionStorage rather than
 * localStorage. This is a deliberate, documented trade-off:
 *
 *   - sessionStorage is cleared when the tab/browser closes (smaller window
 *     of exposure than localStorage, which persists indefinitely)
 *   - It is still readable by any injected script (XSS risk remains) —
 *     this is NOT equivalent to an httpOnly cookie
 *   - We never persist the ACCESS token anywhere outside memory, which
 *     limits exposure of the short-lived, high-privilege token specifically
 *
 * RECOMMENDED PRODUCTION UPGRADE:
 *   Change POST /api/v1/auth/login and /api/v1/auth/refresh on the backend
 *   to set the refresh token via Set-Cookie: refreshToken=...; HttpOnly;
 *   Secure; SameSite=Strict; Path=/api/v1/auth — and stop returning it in
 *   the JSON body for web clients. Then this file only needs to manage the
 *   in-memory access token, and /auth/refresh is called with
 *   credentials: 'include' instead of a body param.
 */

import type { User } from '../types';

// ─── In-memory access token (cleared on full page reload — intentional) ────

let accessTokenMemory: string | null = null;
let accessTokenExpiry: number | null = null;

export function setAccessToken(token: string, expiresInSeconds: number): void {
  accessTokenMemory = token;
  accessTokenExpiry = Date.now() + expiresInSeconds * 1000;
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export function isAccessTokenExpired(bufferMs = 30_000): boolean {
  if (!accessTokenExpiry) return true;
  return Date.now() >= accessTokenExpiry - bufferMs;
}

export function clearAccessToken(): void {
  accessTokenMemory = null;
  accessTokenExpiry = null;
}

// ─── Refresh token (sessionStorage — see security note above) ──────────────

const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_CACHE_KEY = 'auth_user_cache';

export function setRefreshToken(token: string): void {
  sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

export function clearRefreshToken(): void {
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

// ─── User cache (non-sensitive profile data only, for fast UI hydration) ───

export function setCachedUser(user: User): void {
  sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
}

export function getCachedUser(): User | null {
  const raw = sessionStorage.getItem(USER_CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearCachedUser(): void {
  sessionStorage.removeItem(USER_CACHE_KEY);
}

// ─── Clear everything (logout) ──────────────────────────────────────────────

export function clearAllAuthData(): void {
  clearAccessToken();
  clearRefreshToken();
  clearCachedUser();
}
