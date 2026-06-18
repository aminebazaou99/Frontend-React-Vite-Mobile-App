// ─── Enums (mirror Java backend) ───────────────────────────────────────────

export type Role =
  | 'CLIENT'
  | 'WORKER'
  | 'MODERATOR'
  | 'SUPPORT'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export type Permission =
  | 'user:read' | 'user:update' | 'user:delete' | 'user:ban'
  | 'client:read' | 'client:write'
  | 'worker:read' | 'worker:write'
  | 'booking:create' | 'booking:read' | 'booking:accept' | 'booking:reject' | 'booking:cancel'
  | 'service:create' | 'service:read' | 'service:update' | 'service:delete'
  | 'review:create' | 'review:read' | 'review:delete'
  | 'profile:read' | 'profile:write'
  | 'message:send'
  | 'report:read' | 'report:resolve'
  | 'dispute:read' | 'dispute:resolve'
  | 'dashboard:read' | 'analytics:read'
  | 'admin:create' | 'admin:update' | 'admin:delete'
  | 'system:settings';

// ─── API Response wrappers ──────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  timestamp: string;
}

// RFC 9457 ProblemDetail (Spring Boot error format)
export interface ProblemDetail {
  type?: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  timestamp?: string;
  errors?: Record<string, string>; // validation field errors
}

// ─── User ───────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  gender?: string;
  profilePhotoUrl?: string;
  role: Role;
  permissions: Permission[];
  emailVerified: boolean;
  phoneVerified: boolean;
  enabled: boolean;
  accountNonLocked: boolean;
  city?: string;
  country?: string;
  createdAt: string;
  lastLoginAt?: string;
}

// ─── Auth ───────────────────────────────────────────────────────────────────

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number; // seconds
  user: User;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  role: 'CLIENT' | 'WORKER';
  gender?: string;
  addressLine1?: string;
  city?: string;
  country?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  deviceName?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  gender?: string;
  profilePhotoUrl?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

// ─── Pagination ─────────────────────────────────────────────────────────────

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
