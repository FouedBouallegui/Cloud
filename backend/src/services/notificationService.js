import { ApiError } from '../utils/ApiError.js';
import { createRecord, findRecord, listRecords, queryRecords, updateRecord } from '../utils/repository.js';

export async function listNotifications(user, query = {}) {
  const filters = { schoolId: user.schoolId, userId: user.id };
  if (query.unread === 'true') filters.readAt = null;
  return queryRecords('notifications', { filters, ...query });
}

export async function unreadCount(user) {
  const notifications = await listRecords('notifications', { schoolId: user.schoolId, userId: user.id });
  return notifications.filter((notification) => !notification.readAt).length;
}

export async function markRead(user, id) {
  const notification = await findRecord('notifications', id);
  if (!notification || notification.schoolId !== user.schoolId || notification.userId !== user.id) {
    throw new ApiError(404, 'Notification not found');
  }
  return updateRecord('notifications', id, { readAt: new Date().toISOString() });
}

export async function markAllRead(user) {
  const notifications = await listRecords('notifications', { schoolId: user.schoolId, userId: user.id });
  const readAt = new Date().toISOString();
  for (const notification of notifications.filter((item) => !item.readAt)) {
    await updateRecord('notifications', notification.id, { readAt });
  }
  return { updated: notifications.filter((item) => !item.readAt).length };
}

export async function createNotification(input) {
  return createRecord('notifications', {
    schoolId: input.schoolId,
    userId: input.userId,
    type: input.type || 'info',
    title: input.title,
    text: input.text,
    relatedPath: input.relatedPath || '/dashboard',
    sentAt: input.sentAt || new Date().toISOString(),
    readAt: null
  });
}
