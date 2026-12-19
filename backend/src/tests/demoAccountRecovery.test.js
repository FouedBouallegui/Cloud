process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const bcrypt = (await import('bcrypt')).default;
const { readDatabase, writeDatabase } = await import('../config/db.js');
const {
  canSeedDemoDataset,
  restoreDemoAccounts,
  restoreDemoEnvironment
} = await import('../seeders/index.js');

let originalDatabase;

describe('demo account recovery', () => {
  beforeAll(async () => {
    originalDatabase = await readDatabase();
  });

  afterAll(async () => {
    await writeDatabase(originalDatabase);
  });

  it('only seeds the full demo dataset when business collections are empty', () => {
    const demoOnlyDatabase = {
      users: [
        'admin@demo-school.com',
        'director@demo-school.com',
        'teacher@demo-school.com',
        'accountant@demo-school.com',
        'parent@demo-school.com',
        'student@demo-school.com'
      ].map((email) => ({ email, schoolId: 'demo-school' })),
      schools: [{ id: 'demo-school' }],
      students: []
    };

    expect(canSeedDemoDataset(demoOnlyDatabase)).toBe(true);
    expect(canSeedDemoDataset({
      ...demoOnlyDatabase,
      auditLogs: [{ id: 'existing-log' }],
      notifications: [{ id: 'existing-notification' }],
      alerts: [{ id: 'existing-alert' }],
      events: [{ id: 'existing-event' }]
    })).toBe(true);
    expect(canSeedDemoDataset({
      ...demoOnlyDatabase,
      users: [...demoOnlyDatabase.users, { email: 'owner@other-school.example', schoolId: 'other-school' }],
      schools: [...demoOnlyDatabase.schools, { id: 'other-school' }]
    })).toBe(true);
    expect(canSeedDemoDataset({
      ...demoOnlyDatabase,
      students: [{ id: 'existing-student' }]
    })).toBe(false);
  });

  it('restores the full sample dataset while preserving existing accounts and schools', async () => {
    const emptyDatabase = Object.fromEntries(
      Object.keys(originalDatabase).map((collection) => [collection, []])
    );
    const existingUser = { id: 'existing-user', email: 'owner@other-school.example' };
    const existingSchool = { id: 'other-school', name: 'Existing school' };
    await writeDatabase({
      ...emptyDatabase,
      users: [existingUser],
      schools: [existingSchool]
    });

    const result = await restoreDemoEnvironment();
    const restoredDatabase = await readDatabase();

    expect(result.datasetSeeded).toBe(true);
    expect(restoredDatabase.users).toHaveLength(7);
    expect(restoredDatabase.users).toContainEqual(existingUser);
    expect(restoredDatabase.schools).toContainEqual(existingSchool);
    expect(restoredDatabase.students).toHaveLength(90);
    expect(restoredDatabase.teachers).toHaveLength(5);
    expect(restoredDatabase.payments).toHaveLength(60);
  });

  it('preserves operational records when restoring the demo dataset', async () => {
    const emptyDatabase = Object.fromEntries(
      Object.keys(originalDatabase).map((collection) => [collection, []])
    );
    const operationalRecords = {
      auditLogs: [{ id: 'existing-log' }],
      notifications: [{ id: 'existing-notification' }],
      alerts: [{ id: 'existing-alert' }],
      events: [{ id: 'existing-event' }]
    };
    await writeDatabase({ ...emptyDatabase, ...operationalRecords });

    const result = await restoreDemoEnvironment();
    const restoredDatabase = await readDatabase();

    expect(result.datasetSeeded).toBe(true);
    expect(result.preservedCollections).toEqual([
      'users',
      'schools',
      'auditLogs',
      'notifications',
      'alerts',
      'events'
    ]);
    expect(restoredDatabase.auditLogs).toEqual(operationalRecords.auditLogs);
    expect(restoredDatabase.notifications).toEqual(operationalRecords.notifications);
    expect(restoredDatabase.alerts).toEqual(operationalRecords.alerts);
    expect(restoredDatabase.events).toEqual(operationalRecords.events);
    expect(restoredDatabase.students).toHaveLength(90);
  });

  it('restores demo sign-ins without replacing other records and is repeatable', async () => {
    const preservedStudent = { id: 'preserved-student', name: 'Existing student' };
    const staleDirector = {
      id: 'existing-director',
      name: 'Old Director',
      email: 'director@demo-school.com',
      passwordHash: await bcrypt.hash('old-password', 4),
      role: 'Director',
      schoolId: 'old-school',
      active: true
    };
    const schoolScopedAdmin = {
      id: 'existing-admin',
      name: 'School Admin',
      email: 'admin@demo-school.com',
      passwordHash: await bcrypt.hash('Demo@2026', 4),
      role: 'School Admin',
      schoolId: 'old-school',
      active: true
    };
    const unrelatedUser = {
      id: 'user-admin',
      name: 'Existing Admin',
      email: 'admin@other-school.example',
      passwordHash: 'unmodified-hash',
      role: 'School Admin',
      schoolId: 'old-school',
      active: true
    };
    const emptyDatabase = Object.fromEntries(
      Object.keys(originalDatabase).map((collection) => [collection, []])
    );
    await writeDatabase({
      ...emptyDatabase,
      users: [staleDirector, schoolScopedAdmin, unrelatedUser],
      schools: [{ id: 'old-school', name: 'Existing school' }],
      students: [preservedStudent]
    });

    const firstRun = await restoreDemoAccounts();
    const restoredDatabase = await readDatabase();
    expect(firstRun).toEqual({ created: 4, reset: 2, schoolCreated: true });
    expect(restoredDatabase.users).toHaveLength(7);
    expect(restoredDatabase.students).toEqual([preservedStudent]);
    expect(restoredDatabase.schools).toHaveLength(2);
    expect(restoredDatabase.users.find((user) => user.id === 'user-admin')).toEqual(unrelatedUser);

    const demoUsers = restoredDatabase.users.filter((user) =>
      user.email.endsWith('@demo-school.com')
    );
    expect(demoUsers).toHaveLength(6);
    expect(demoUsers.every((user) => user.schoolId === 'demo-school')).toBe(true);
    for (const user of demoUsers) {
      expect(await bcrypt.compare('Demo@2026', user.passwordHash)).toBe(true);
    }

    expect(await restoreDemoAccounts()).toEqual({
      created: 0,
      reset: 0,
      schoolCreated: false
    });
    expect((await readDatabase()).users).toHaveLength(7);
  });
});
