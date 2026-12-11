import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';
import * as notificationService from '../services/notificationService.js';

export const notificationControllers = {
  list: asyncHandler(async (req, res) => {
    const result = await notificationService.listNotifications(req.user, req.query);
    res.json(successResponse({ data: result.records, meta: result.meta }));
  }),
  unreadCount: asyncHandler(async (req, res) => {
    res.json(successResponse({ data: { count: await notificationService.unreadCount(req.user) } }));
  }),
  read: asyncHandler(async (req, res) => {
    res.json(successResponse({ message: 'Notification marked as read', data: await notificationService.markRead(req.user, req.params.id) }));
  }),
  readAll: asyncHandler(async (req, res) => {
    res.json(successResponse({ message: 'Notifications marked as read', data: await notificationService.markAllRead(req.user) }));
  })
};
