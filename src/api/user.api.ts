import apiClient from './client';
import type { ApiResponse, User, UpdateProfileRequest, Page, Role } from '../types';

export async function getMyProfile(): Promise<ApiResponse<User>> {
  const res = await apiClient.get<ApiResponse<User>>('/users/me');
  return res.data;
}

export async function updateMyProfile(data: UpdateProfileRequest): Promise<ApiResponse<User>> {
  const res = await apiClient.patch<ApiResponse<User>>('/users/me', data);
  return res.data;
}

export async function getAllUsers(params: {
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: 'asc' | 'desc';
}): Promise<ApiResponse<Page<User>>> {
  const res = await apiClient.get<ApiResponse<Page<User>>>('/admin/users', { params });
  return res.data;
}

export async function getUsersByRole(
  role: Role,
  params: { page?: number; size?: number }
): Promise<ApiResponse<Page<User>>> {
  const res = await apiClient.get<ApiResponse<Page<User>>>(`/admin/users/role/${role}`, { params });
  return res.data;
}

export async function getUserById(id: string): Promise<ApiResponse<User>> {
  const res = await apiClient.get<ApiResponse<User>>(`/admin/users/${id}`);
  return res.data;
}

export async function banUser(id: string): Promise<ApiResponse<void>> {
  const res = await apiClient.post<ApiResponse<void>>(`/admin/users/${id}/ban`);
  return res.data;
}

export async function unbanUser(id: string): Promise<ApiResponse<void>> {
  const res = await apiClient.post<ApiResponse<void>>(`/admin/users/${id}/unban`);
  return res.data;
}

export async function deleteUser(id: string): Promise<ApiResponse<void>> {
  const res = await apiClient.delete<ApiResponse<void>>(`/admin/users/${id}`);
  return res.data;
}
