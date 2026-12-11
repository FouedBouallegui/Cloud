import { api } from '../axios';
import type { ApiResponse } from '../../types';

export type RecordData = Record<string, unknown> & { id: string };

export interface FormOptions {
  classes: RecordData[];
  parents: RecordData[];
  teachers: RecordData[];
  levels: RecordData[];
  academicYears: RecordData[];
  subjects: RecordData[];
}

export async function listAcademic(collection: 'students' | 'teachers' | 'classes', params?: Record<string, string | number>) {
  const response = await api.get<ApiResponse<RecordData[]>>(`/${collection}`, { params });
  return response.data;
}

export async function getAcademic(collection: 'students' | 'teachers' | 'classes', id: string) {
  const response = await api.get<ApiResponse<RecordData>>(`/${collection}/${id}`);
  return response.data.data;
}

export async function saveAcademic(collection: 'students' | 'teachers' | 'classes', data: Record<string, unknown>, id?: string) {
  const response = await (id ? api.patch<ApiResponse<RecordData>>(`/${collection}/${id}`, data) : api.post<ApiResponse<RecordData>>(`/${collection}`, data));
  return response.data.data;
}

export async function removeAcademic(collection: 'students' | 'teachers' | 'classes', id: string) {
  await api.delete(`/${collection}/${id}`);
}

export async function getFormOptions() {
  const response = await api.get<ApiResponse<FormOptions>>('/options');
  return response.data.data;
}
