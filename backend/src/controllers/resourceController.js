import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';
import {
  createResource,
  deleteResource,
  listResource,
  updateResource
} from '../services/resourceService.js';
import { tenantFilter } from '../middlewares/tenant.js';
import { createNotification } from '../services/notificationService.js';
import { listRecords } from '../utils/repository.js';

async function notifyCreated(collection, record) {
  const users = await listRecords('users', { schoolId: record.schoolId });
  let recipients = [];
  if (collection === 'payments' && record.parentId) recipients = users.filter((user) => user.id === record.parentId);
  if (collection === 'attendance' && record.studentId) {
    const student = (await listRecords('students', { schoolId: record.schoolId, id: record.studentId }))[0];
    recipients = users.filter((user) => user.id === student?.parentId);
  }
  if (collection === 'messages') recipients = users.filter((user) => user.id !== record.senderId);
  if (collection === 'complaints' || collection === 'alerts') recipients = users.filter((user) => ['School Admin', 'Director'].includes(user.role));
  for (const user of recipients) {
    await createNotification({
      schoolId: record.schoolId,
      userId: user.id,
      type: collection === 'payments' ? 'payment' : collection === 'messages' ? 'message' : 'risk',
      title: collection === 'payments' ? 'Payment update' : collection === 'messages' ? 'New announcement' : 'New school alert',
      text: `There is a new ${collection.slice(0, -1)} update to review.`,
      relatedPath: `/${collection}`
    });
  }
}

export function resourceHandlers(collection) {
  return {
    list: asyncHandler(async (req, res) => {
      req.resourceCollection = collection;
      const result = await listResource(collection, tenantFilter(req), req.query);
      res.json(successResponse({ data: result.records, meta: result.meta }));
    }),
    create: asyncHandler(async (req, res) => {
      req.resourceCollection = collection;
      const result = await createResource(collection, req.body, tenantFilter(req));
      await notifyCreated(collection, result);
      res.status(201).json(successResponse({ message: 'Resource created', data: result }));
    }),
    update: asyncHandler(async (req, res) => {
      req.resourceCollection = collection;
      const result = await updateResource(collection, req.params.id, req.body, tenantFilter(req));
      res.json(successResponse({ message: 'Resource updated', data: result }));
    }),
    remove: asyncHandler(async (req, res) => {
      req.resourceCollection = collection;
      const result = await deleteResource(collection, req.params.id, tenantFilter(req));
      res.json(successResponse({ message: 'Resource deleted', data: result }));
    })
  };
}
