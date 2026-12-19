process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const bcrypt = (await import('bcrypt')).default;
const { readDatabase, writeDatabase } = await import('../config/db.js');
const { restoreDemoAccounts } = await import('../seeders/index.js');

let originalDatabase;

describe('demo account recovery', () => {
  beforeAll(async () => {
    originalDatabase = await readDatabase();
  });

  afterAll(async () => {
    await writeDatabase(originalDatabase);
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
      users: [staleDirector, unrelatedUser],
      schools: [{ id: 'old-school', name: 'Existing school' }],
      students: [preservedStudent]
    });

    const firstRun = await restoreDemoAccounts();
    const restoredDatabase = await readDatabase();
    expect(firstRun).toEqual({ created: 5, reset: 1, schoolCreated: true });
    expect(restoredDatabase.users).toHaveLength(7);
    expect(restoredDatabase.students).toEqual([preservedStudent]);
    expect(restoredDatabase.schools).toHaveLength(2);
    expect(restoredDatabase.users.find((user) => user.id === 'user-admin')).toEqual(unrelatedUser);

    const demoUsers = restoredDatabase.users.filter((user) =>
      user.email.endsWith('@demo-school.com')
    );
    expect(demoUsers).toHaveLength(6);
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
