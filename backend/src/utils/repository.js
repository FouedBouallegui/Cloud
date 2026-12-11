import { randomUUID } from 'node:crypto';
import { readDatabase, writeDatabase } from '../config/db.js';

function now() {
  return new Date().toISOString();
}

function matches(record, filters = {}) {
  return Object.entries(filters).every(([key, value]) => {
    if (value === undefined || value === '') return true;
    if (value === null) return record[key] === null;
    return String(record[key]) === String(value);
  });
}

export async function listRecords(collection, filters = {}) {
  const database = await readDatabase();
  return (database[collection] || []).filter((record) => matches(record, filters));
}

export async function queryRecords(collection, {
  filters = {},
  search = '',
  page = 1,
  limit = 20,
  sortBy = 'createdAt',
  sortOrder = 'desc'
} = {}) {
  const records = (await listRecords(collection, filters)).filter((record) => !record.deletedAt);
  const normalizedSearch = search.trim().toLowerCase();
  const searched = normalizedSearch
    ? records.filter((record) => JSON.stringify(record).toLowerCase().includes(normalizedSearch))
    : records;
  const sorted = [...searched].sort((a, b) => {
    const left = String(a[sortBy] ?? '');
    const right = String(b[sortBy] ?? '');
    return sortOrder === 'asc' ? left.localeCompare(right) : right.localeCompare(left);
  });
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const start = (safePage - 1) * safeLimit;
  return {
    records: sorted.slice(start, start + safeLimit),
    meta: { page: safePage, limit: safeLimit, total: sorted.length, pages: Math.ceil(sorted.length / safeLimit) }
  };
}

export async function findRecord(collection, id) {
  const records = await listRecords(collection, { id });
  return records[0] || null;
}

export async function createRecord(collection, input) {
  const database = await readDatabase();
  const timestamp = now();
  const record = {
    id: randomUUID(),
    ...input,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  database[collection] = database[collection] || [];
  database[collection].push(record);
  await writeDatabase(database);
  return record;
}

export async function createSchoolWithAdmin(schoolInput, adminInput) {
  const database = await readDatabase();
  const duplicateEmail = (database.users || []).some(
    (user) => !user.deletedAt && user.email?.toLowerCase() === adminInput.email.toLowerCase()
  );
  if (duplicateEmail) return null;

  const timestamp = now();
  const school = {
    id: randomUUID(),
    ...schoolInput,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  const admin = {
    id: randomUUID(),
    ...adminInput,
    schoolId: school.id,
    createdAt: timestamp,
    updatedAt: timestamp
  };
  database.schools = database.schools || [];
  database.users = database.users || [];
  database.schools.push(school);
  database.users.push(admin);
  await writeDatabase(database);
  return { school, admin };
}

export async function updateRecord(collection, id, updates) {
  const database = await readDatabase();
  const records = database[collection] || [];
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) return null;

  records[index] = {
    ...records[index],
    ...updates,
    id,
    updatedAt: now()
  };
  await writeDatabase(database);
  return records[index];
}

export async function deleteRecord(collection, id) {
  const database = await readDatabase();
  const records = database[collection] || [];
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) return false;

  records[index] = { ...records[index], deletedAt: now(), updatedAt: now() };
  await writeDatabase(database);
  return true;
}

export async function replaceCollection(collection, records) {
  const database = await readDatabase();
  database[collection] = records;
  await writeDatabase(database);
}
