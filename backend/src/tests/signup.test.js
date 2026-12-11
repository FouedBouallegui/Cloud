process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const { default: app } = await import('../app.js');
const request = (await import('supertest')).default;
const { readDatabase, writeDatabase } = await import('../config/db.js');
const { createRecord } = await import('../utils/repository.js');
const { getOverview } = await import('../services/analyticsService.js');
let originalDatabase;

describe('school signup', () => {
  beforeAll(async () => {
    originalDatabase = await readDatabase();
  });

  afterAll(async () => {
    await writeDatabase(originalDatabase);
  });

  it('creates a clean school tenant and reports live student, teacher, and parent totals', async () => {
    const response = await request(app).post('/api/v1/auth/signup').send({
      schoolName: 'Northstar Academy',
      name: 'School Owner',
      email: 'owner@northstar.example',
      password: 'secure-password'
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe('School Admin');
    const schoolId = response.body.data.user.schoolId;
    expect((await getOverview(schoolId)).counts).toEqual({
      students: 0,
      teachers: 0,
      parents: 0,
      classes: 0
    });

    await createRecord('students', { schoolId, name: 'New Student' });
    await createRecord('teachers', { schoolId, name: 'New Teacher' });
    await createRecord('users', { schoolId, name: 'New Parent', role: 'Parent' });
    expect((await getOverview(schoolId)).counts).toEqual({
      students: 1,
      teachers: 1,
      parents: 1,
      classes: 0
    });

    const duplicate = await request(app).post('/api/v1/auth/signup').send({
      schoolName: 'Another Academy',
      name: 'Other Owner',
      email: 'OWNER@northstar.example',
      password: 'secure-password'
    });
    expect(duplicate.status).toBe(409);
  });
});
