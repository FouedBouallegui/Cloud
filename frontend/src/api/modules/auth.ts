import { api } from '../axios';
import type { ApiResponse, User } from '../../types';

export async function login(email: string, password: string) {
  const response = await api.post<ApiResponse<{ accessToken: string; user: User }>>(
    '/auth/login',
    { email, password }
  );
  return response.data.data;
}

export async function registerSchool(input: {
  schoolName: string;
  name: string;
  email: string;
  password: string;
}) {
  const response = await api.post<ApiResponse<{ accessToken: string; user: User }>>(
    '/auth/signup',
    input
  );
  return response.data.data;
}

export async function getMe() {
  const response = await api.get<ApiResponse<User>>('/auth/me');
  return response.data.data;
}
