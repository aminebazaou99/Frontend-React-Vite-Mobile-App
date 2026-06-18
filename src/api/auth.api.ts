import apiClient from './client';
import type {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
} from '../types';

export async function register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
  return res.data;
}

export async function login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
  return res.data;
}

export async function logout(refreshToken?: string): Promise<void> {
  await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
}

export async function logoutAllDevices(): Promise<void> {
  await apiClient.post('/auth/logout-all');
}

export async function verifyEmail(token: string): Promise<ApiResponse<void>> {
  const res = await apiClient.get<ApiResponse<void>>(`/auth/verify-email?token=${token}`);
  return res.data;
}

export async function resendVerification(email: string): Promise<ApiResponse<void>> {
  const res = await apiClient.post<ApiResponse<void>>('/auth/resend-verification', { email });
  return res.data;
}

export async function forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>> {
  const res = await apiClient.post<ApiResponse<void>>('/auth/forgot-password', data);
  return res.data;
}

export async function resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>> {
  const res = await apiClient.post<ApiResponse<void>>('/auth/reset-password', data);
  return res.data;
}

export async function changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>> {
  const res = await apiClient.post<ApiResponse<void>>('/auth/change-password', data);
  return res.data;
}
