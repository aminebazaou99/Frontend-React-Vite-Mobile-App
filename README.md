# Auth Web App — React + Vite + TypeScript + Tailwind v4

A complete, production-grade authentication frontend that connects to the
Spring Boot `auth-system` backend. Includes login, registration (CLIENT /
WORKER), email verification, forgot/reset password, profile management,
change password, and logout (single device + all devices).

## Stack

- **React 19** + **Vite 8** + **TypeScript** (strict mode)
- **Tailwind CSS v4** (via `@tailwindcss/vite`, zero-config)
- **React Router v6** for routing and route guards
- **React Hook Form** + **Zod** for form validation (rules mirror the backend exactly)
- **Axios** with interceptors for automatic token refresh and rotation

## Quick start

```bash
npm install
cp .env.example .env      # then edit VITE_API_URL if your backend isn't on localhost:8080
npm run dev
```

Open http://localhost:5173

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the Spring Boot backend (no trailing slash, no `/api/v1`) | `http://localhost:8080` |

## Available scripts

```bash
npm run dev       # start dev server with HMR
npm run build     # type-check (tsc -b) + production build
npm run preview   # preview the production build locally
npm run lint      # run ESLint
```

## Security model — token storage

This is the most important design decision in the app, so it's documented
here explicitly.

**The problem:** Storing JWTs in `localStorage` is the most common mistake
in web auth — any successful XSS payload can read `localStorage` and steal
both tokens indefinitely, since `localStorage` has no expiry and persists
across tabs/sessions.

**What this app does instead:**

| Token | Storage | Why |
|---|---|---|
| Access token (15 min) | **In-memory only** (`tokenStorage.ts` module variable) | Never touches disk. Lost on page reload by design — re-acquired via the refresh token. Smallest possible exposure window for the highest-privilege token. |
| Refresh token (7 days) | `sessionStorage` | Cleared when the tab/browser closes — smaller exposure window than `localStorage`. **This is a documented trade-off, not the ideal solution** (see below). |

**The ideal solution (recommended upgrade path):**
Have the backend set the refresh token as an `HttpOnly; Secure; SameSite=Strict`
cookie on `/auth/login` and `/auth/refresh`, scoped to `Path=/api/v1/auth`,
and stop returning it in the JSON body for web clients. An `HttpOnly` cookie
is **never readable by JavaScript**, which closes the XSS exposure window
for the refresh token completely. The mobile app can keep using the JSON
body + `expo-secure-store`, since that's a different (and already secure)
storage mechanism on-device.

This upgrade requires a backend change (see `SecurityConfig.java` CORS
config — `allowCredentials(true)` is already set, so the backend is ready
for cookies once `Set-Cookie` is added to the login/refresh response).

## Auth flow

1. **Login/Register** → backend returns `{ accessToken, refreshToken, expiresIn, user }`
2. Access token → memory; refresh token → `sessionStorage`; user → `sessionStorage` (non-sensitive cache for fast UI hydration)
3. Every API request: Axios request interceptor attaches `Authorization: Bearer <token>`, refreshing first if the token is within 30 seconds of expiry
4. On any `401`: response interceptor calls `/auth/refresh` once, retries the original request, and only logs the user out if the refresh itself fails (expired/revoked refresh token)
5. **Token rotation**: every successful refresh issues a brand new refresh token and the old one is invalidated server-side — matches the backend's rotation-on-use design exactly
6. **Page reload**: the in-memory access token is lost intentionally. On app boot, if a refresh token exists in `sessionStorage`, the app silently calls `/users/me`, which 401s once and triggers the same refresh-and-retry flow — so a reload doesn't log the user out unless the refresh token is actually invalid

## Form validation

All validation rules in `src/utils/validation.ts` are Zod schemas that
**mirror the backend's `@Pattern`/`@Size` annotations exactly** (see
`RegisterRequest.java`, `ResetPasswordRequest.java`, etc.), so users get
instant client-side feedback that matches what the server will ultimately
enforce — while the server remains the actual source of truth and re-validates
everything independently.

## Error handling

The backend returns RFC 9457 `ProblemDetail` JSON on every error
(`GlobalExceptionHandler.java`). `src/utils/errorHandler.ts` parses this into
a consistent `AppError` shape (`title`, `message`, `status`, `fieldErrors`)
used uniformly across every page.

## Project structure

```
src/
├── api/              Axios client + typed API functions (auth, user)
├── components/
│   ├── common/       TextField, Button, Alert, Badge, AuthLayout
│   └── layout/        Navbar, AppLayout (wraps authenticated pages)
├── context/           AuthContext.tsx (provider) + auth-context.ts (context object)
├── hooks/              useAuth, useHasPermission, useHasRole
├── pages/
│   ├── auth/           Login, Register, ForgotPassword, ResetPassword,
│   │                   VerifyEmail, VerifyEmailNotice
│   └── ProfilePage.tsx Profile view/edit + change password + logout-all
├── routes/             ProtectedRoute, PublicOnlyRoute
├── types/              TypeScript types mirroring backend DTOs exactly
└── utils/              tokenStorage, errorHandler, validation (Zod schemas)
```

## Verified before delivery

```bash
npx tsc -b        # zero type errors
npm run build     # builds cleanly, 183 modules
npx eslint .      # zero errors, zero warnings
npm run dev       # dev server boots in <500ms
```
