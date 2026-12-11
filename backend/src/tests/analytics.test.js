process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const { readDatabase, writeDatabase } = await import('../config/db.js');
const { replaceCollection } = await import('../utils/repository.js');
const { getRiskAlerts } = await import('../services/analyticsService.js');
let originalDatabase;

describe('early warning analytics', () => {
  beforeAll(async () => {
    originalDatabase = await readDatabase();
  });

  afterAll(async () => {
    await writeDatabase(originalDatabase);
  });

  beforeEach(async () => {
    await replaceCollection('students', [
      { id: 'student-1', schoolId: 'school-1', name: 'At Risk Student' },
      { id: 'student-2', schoolId: 'school-1', name: 'Stable Student' }
    ]);
    await replaceCollection('attendance', [
      { id: 'attendance-1', schoolId: 'school-1', studentId: 'student-1', status: 'absent' },
      { id: 'attendance-2', schoolId: 'school-1', studentId: 'student-1', status: 'absent' },
      { id: 'attendance-3', schoolId: 'school-1', studentId: 'student-2', status: 'present' }
    ]);
    await replaceCollection('assessments', [
      { id: 'assessment-1', schoolId: 'school-1', studentId: 'student-1', score: 30 },
      { id: 'assessment-2', schoolId: 'school-1', studentId: 'student-2', score: 85 }
    ]);
  });

  it('flags students with absences and low grades', async () => {
    const alerts = await getRiskAlerts('school-1');
    expect(alerts[0].studentId).toBe('student-1');
    expect(alerts[0].severity).toBe('medium');
    expect(alerts[0].reasons).toEqual(expect.arrayContaining(['2 absence(s)']));
  });
});
