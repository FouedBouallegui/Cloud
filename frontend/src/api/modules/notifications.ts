import { api } from '../axios';
import type { ApiResponse } from '../../types';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  text: string;
  relatedPath: string;
  sentAt: string;
  readAt: string | null;
}

export async function listNotifications(unread = false) {
  const response = await api.get<ApiResponse<NotificationItem[]>>('/notifications', { params: unread ? { unread: 'true' } : undefined });
  return response.data;
}

export async function getUnreadCount() {
  const response = await api.get<ApiResponse<{ count: number }>>('/notifications/unread-count');
  return response.data.data.count;
}

export async function markNotificationRead(id: string) {
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await api.patch('/notifications/read-all');
}
