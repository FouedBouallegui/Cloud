import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { env } from './env.js';
import { logger } from './logger.js';

const { Pool } = pg;
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const databaseDirectory = path.resolve(currentDirectory, '../../data');
const databasePath = path.join(databaseDirectory, 'database.json');
export const pool = env.databaseUrl
  ? new Pool({
      connectionString: env.databaseUrl,
      ssl: env.nodeEnv === 'production' ? { rejectUnauthorized: false } : undefined
    })
  : null;

const initialDatabase = {
  users: [],
  schools: [],
  academicYears: [],
  levels: [],
  students: [],
  teachers: [],
  classes: [],
  subjects: [],
  timetable: [],
  attendance: [],
  assessments: [],
  payments: [],
  messages: [],
  notifications: [],
  complaints: [],
  alerts: [],
  auditLogs: []
};

if (pool) {
  pool.on('error', (error) => {
    logger.error('Unexpected PostgreSQL pool error', error);
  });
}

export async function withTransaction(operation) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const result = await operation(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      logger.error('Failed to roll back PostgreSQL transaction', rollbackError);
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function initializeDatabase() {
  if (pool) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS app_records (
        collection TEXT NOT NULL,
        record_id TEXT NOT NULL,
        data JSONB NOT NULL,
        PRIMARY KEY (collection, record_id),
        CHECK (data->>'id' = record_id)
      )
    `);
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS app_records_users_email_unique_idx
      ON app_records (lower(data->>'email'))
      WHERE collection = 'users'
        AND data->>'deletedAt' IS NULL
        AND data->>'email' IS NOT NULL
    `);
    logger.info('PostgreSQL database ready');
    return;
  }

  await mkdir(databaseDirectory, { recursive: true });

  try {
    await readFile(databasePath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }

    await writeFile(databasePath, `${JSON.stringify(initialDatabase, null, 2)}\n`, 'utf8');
  }

  logger.info(`Local database ready at ${databasePath}`);
}

export async function readDatabase() {
  if (pool) {
    const database = Object.fromEntries(
      Object.keys(initialDatabase).map((collection) => [collection, []])
    );
    const { rows } = await pool.query(
      'SELECT collection, data FROM app_records ORDER BY collection, record_id'
    );

    for (const { collection, data } of rows) {
      database[collection] = database[collection] || [];
      database[collection].push(data);
    }

    return database;
  }

  const contents = await readFile(databasePath, 'utf8');
  return JSON.parse(contents);
}

export async function writeDatabase(database) {
  if (pool) {
    await withTransaction(async (client) => {
      await client.query('DELETE FROM app_records');
      for (const [collection, records] of Object.entries(database)) {
        for (const record of records) {
          await client.query(
            'INSERT INTO app_records (collection, record_id, data) VALUES ($1, $2, $3::jsonb)',
            [collection, String(record.id), JSON.stringify(record)]
          );
        }
      }
    });
    return;
  }

  const temporaryPath = `${databasePath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, databasePath);
}

export async function insertRecords(client, collection, records) {
  for (const record of records) {
    if (record.id === undefined || record.id === null) {
      throw new Error(`Record in collection "${collection}" is missing an id`);
    }
    await client.query(
      'INSERT INTO app_records (collection, record_id, data) VALUES ($1, $2, $3::jsonb)',
      [collection, String(record.id), JSON.stringify(record)]
    );
  }
}

export { databasePath };
