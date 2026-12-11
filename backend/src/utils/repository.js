import { randomUUID } from 'node:crypto';
import {
  insertRecords,
  pool,
  readDatabase,
  withTransaction,
  writeDatabase
} from '../config/db.js';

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
  const records = pool
    ? (await pool.query('SELECT data FROM app_records WHERE collection = $1', [collection])).rows.map(
        ({ data }) => data
      )
    : (await readDatabase())[collection] || [];
  return records.filter((record) => matches(record, filters));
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
  if (pool) {
    const { rows } = await pool.query(
      'SELECT data FROM app_records WHERE collection = $1 AND record_id = $2',
      [collection, String(id)]
    );
    return rows[0]?.data || null;
  }

  const records = await listRecords(collection, { id });
  return records[0] || null;
}

export async function createRecord(collection, input) {
  const timestamp = now();
  const record = {
    id: randomUUID(),
    ...input,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  if (pool) {
    await pool.query(
      'INSERT INTO app_records (collection, record_id, data) VALUES ($1, $2, $3::jsonb)',
      [collection, String(record.id), JSON.stringify(record)]
    );
    return record;
  }

  const database = await readDatabase();
  database[collection] = database[collection] || [];
  database[collection].push(record);
  await writeDatabase(database);
  return record;
}

export async function createSchoolWithAdmin(schoolInput, adminInput) {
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

  if (pool) {
    try {
      return await withTransaction(async (client) => {
        const duplicate = await client.query(
          `SELECT 1
           FROM app_records
           WHERE collection = 'users'
             AND lower(data->>'email') = lower($1)
             AND data->>'deletedAt' IS NULL`,
          [admin.email]
        );
        if (duplicate.rowCount > 0) return null;

        await insertRecords(client, 'schools', [school]);
        await insertRecords(client, 'users', [admin]);
        return { school, admin };
      });
    } catch (error) {
      if (error.code === '23505') return null;
      throw error;
    }
  }

  const database = await readDatabase();
  const duplicateEmail = (database.users || []).some(
    (user) => !user.deletedAt && user.email?.toLowerCase() === adminInput.email.toLowerCase()
  );
  if (duplicateEmail) return null;

  database.schools = database.schools || [];
  database.users = database.users || [];
  database.schools.push(school);
  database.users.push(admin);
  await writeDatabase(database);
  return { school, admin };
}

export async function updateRecord(collection, id, updates) {
  if (pool) {
    const { rows } = await pool.query(
      `UPDATE app_records
       SET data = data || $3::jsonb || jsonb_build_object('id', $4::text, 'updatedAt', $5::text)
       WHERE collection = $1 AND record_id = $2
       RETURNING data`,
      [collection, String(id), JSON.stringify(updates), String(id), now()]
    );
    return rows[0]?.data || null;
  }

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
  if (pool) {
    const timestamp = now();
    const { rowCount } = await pool.query(
      `UPDATE app_records
       SET data = data || jsonb_build_object('deletedAt', $3::text, 'updatedAt', $3::text)
       WHERE collection = $1 AND record_id = $2`,
      [collection, String(id), timestamp]
    );
    return rowCount > 0;
  }

  const database = await readDatabase();
  const records = database[collection] || [];
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) return false;

  records[index] = { ...records[index], deletedAt: now(), updatedAt: now() };
  await writeDatabase(database);
  return true;
}

export async function replaceCollection(collection, records) {
  if (pool) {
    await withTransaction(async (client) => {
      await client.query('DELETE FROM app_records WHERE collection = $1', [collection]);
      await insertRecords(client, collection, records);
    });
    return;
  }

  const database = await readDatabase();
  database[collection] = records;
  await writeDatabase(database);
}
