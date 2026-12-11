import { api } from '../axios';
import type { ApiResponse } from '../../types';

export interface Homework {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  classId: string;
  subjectId?: string | null;
  teacherId?: string | null;
  assignedDate: string;
  dueDate: string;
  status: string;
  attachments?: string[];
  submissions?: Array<{ studentId: string; status: string; fileName?: string | null; grade?: number | null; feedback?: string | null }>;
}

export interface Evaluation {
  id: string;
  title: string;
  type: string;
  classId: string;
  subjectId?: string | null;
  date: string;
  startTime?: string;
  duration?: number;
  room?: string;
  chapters?: string;
  coefficient?: number;
  status: string;
  grades?: Array<{ studentId: string; score: number }>;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: string;
  start: string;
  end?: string;
  classId?: string | null;
  subjectId?: string | null;
  color?: string;
  relatedId?: string;
  description?: string;
  room?: string;
}

export async function getHomework() {
  const response = await api.get<ApiResponse<Homework[]>>('/homework');
  return response.data.data;
}

export async function saveHomework(payload: Partial<Homework>, id?: string) {
  const response = await api.request<ApiResponse<Homework>>({ url: id ? `/homework/${id}` : '/homework', method: id ? 'PATCH' : 'POST', data: payload });
  return response.data.data;
}

export async function submitHomework(id: string, payload: { fileName: string; studentId?: string }) {
  const response = await api.post<ApiResponse<Homework>>(`/homework/${id}/submit`, payload);
  return response.data.data;
}

export async function getEvaluations() {
  const response = await api.get<ApiResponse<Evaluation[]>>('/evaluations');
  return response.data.data;
}

export async function saveEvaluation(payload: Partial<Evaluation>, id?: string) {
  const response = await api.request<ApiResponse<Evaluation>>({ url: id ? `/evaluations/${id}` : '/evaluations', method: id ? 'PATCH' : 'POST', data: payload });
  return response.data.data;
}

export async function saveEvaluationGrades(id: string, grades: Array<{ studentId: string; score: number }>) {
  const response = await api.patch<ApiResponse<Evaluation>>(`/evaluations/${id}/grades`, { grades });
  return response.data.data;
}

export async function getCalendarEvents() {
  const response = await api.get<ApiResponse<CalendarEvent[]>>('/events');
  return response.data.data;
}

export async function saveCalendarEvent(payload: Partial<CalendarEvent>, id?: string) {
  const response = await api.request<ApiResponse<CalendarEvent>>({ url: id ? `/events/${id}` : '/events', method: id ? 'PATCH' : 'POST', data: payload });
  return response.data.data;
}
