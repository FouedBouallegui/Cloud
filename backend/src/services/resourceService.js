import { ApiError } from '../utils/ApiError.js';
import {
  createRecord,
  deleteRecord,
  findRecord,
  queryRecords,
  updateRecord
} from '../utils/repository.js';

export async function listResource(collection, filters, query = {}) {
  return queryRecords(collection, { filters, ...query });
}

export async function createResource(collection, payload, filters) {
  return createRecord(collection, { ...payload, ...filters });
}

export async function updateResource(collection, id, payload, filters) {
  const existing = await findRecord(collection, id);
  const isAllowed = existing && Object.entries(filters).every(([key, value]) => existing[key] === value);
  if (!isAllowed) {
    throw new ApiError(404, 'Resource not found');
  }
  const result = await updateRecord(collection, id, payload);
  return result;
}

export async function deleteResource(collection, id, filters) {
  const result = await updateResource(collection, id, { deletedAt: new Date().toISOString() }, filters);
  return result;
}

export { deleteRecord };
