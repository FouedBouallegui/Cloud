import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logger } from './logger.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const databaseDirectory = path.resolve(currentDirectory, '../../data');
const databasePath = path.join(databaseDirectory, 'database.json');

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

export async function initializeDatabase() {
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
  const contents = await readFile(databasePath, 'utf8');
  return JSON.parse(contents);
}

export async function writeDatabase(database) {
  const temporaryPath = `${databasePath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, databasePath);
}

export { databasePath };
