import { api } from '../axios';
import type { ApiResponse, DashboardOverview, RiskAlert } from '../../types';

export async function getOverview() {
  const response = await api.get<ApiResponse<DashboardOverview>>('/analytics/overview');
  return response.data.data;
}

export async function getRisks() {
  const response = await api.get<ApiResponse<RiskAlert[]>>('/analytics/risks');
  return response.data.data;
}

export async function getRoleDashboard() {
  const response = await api.get<ApiResponse<Record<string, unknown>>>('/analytics/dashboard');
  return response.data.data;
}

export async function getResources(collection: string) {
  const response = await api.get<ApiResponse<Record<string, unknown>[]>>(`/${collection}`);
  return response.data;
}
