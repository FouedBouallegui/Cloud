import bcrypt from 'bcrypt';
import { faker } from '@faker-js/faker';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeDatabase, readDatabase } from '../config/db.js';
import {
  createRecord,
  findRecord,
  listRecords,
  replaceCollection,
  updateRecord
} from '../utils/repository.js';

const password = 'Demo@2026';
const schoolId = 'demo-school';
const recoveryPreservedCollections = [
  'users',
  'schools',
  'auditLogs',
  'notifications',
  'alerts',
  'events'
];
const demoUserProfiles = [
  { id: 'user-admin', name: 'Amina School Admin', email: 'admin@demo-school.com', role: 'School Admin' },
  { id: 'user-director', name: 'Karim Director', email: 'director@demo-school.com', role: 'Director' },
  { id: 'user-teacher', name: 'Nadia Benali', email: 'teacher@demo-school.com', role: 'Teacher', teacherId: 'teacher-001' },
  { id: 'user-accountant', name: 'Sami Accountant', email: 'accountant@demo-school.com', role: 'Accountant' },
  { id: 'user-parent', name: 'Leila Parent', email: 'parent@demo-school.com', role: 'Parent' },
  { id: 'user-student', name: 'Yasmine Student', email: 'student@demo-school.com', role: 'Student', studentId: 'student-001' }
];

export function canSeedDemoDataset(database) {
  return getDemoDatasetBlockers(database).length === 0;
}

function getDemoDatasetBlockers(database) {
  const blockers = [];
  if (!Array.isArray(database.users) || !Array.isArray(database.schools)) {
    return ['missing-users-or-schools'];
  }

  const demoAccountsAreScoped = demoUserProfiles.every(({ email }) =>
    database.users.some(
      (user) => !user.deletedAt && user.email?.toLowerCase() === email && user.schoolId === schoolId
    )
  );
  if (!demoAccountsAreScoped) {
    blockers.push('missing-or-unscoped-demo-accounts');
  }
  if (!database.schools.some((school) => school.id === schoolId)) {
    blockers.push('missing-demo-school');
  }
  for (const collection of recoveryPreservedCollections) {
    if (database[collection] !== undefined && !Array.isArray(database[collection])) {
      blockers.push(`invalid-${collection}`);
    }
  }
  const nonEmptyCollections = Object.entries(database)
    .filter(([collection]) =>
      collection !== 'users' &&
      collection !== 'schools' &&
      !recoveryPreservedCollections.includes(collection)
    )
    .filter(([, records]) => !Array.isArray(records) || records.length > 0)
    .map(([collection]) => `non-empty-${collection}`);
  blockers.push(...nonEmptyCollections);
  return blockers;
}

function getCollectionsToPreserve(database) {
  return recoveryPreservedCollections.filter(
    (collection) => Array.isArray(database[collection]) && database[collection].length > 0
  );
}

function record(id, data) {
  const timestamp = new Date().toISOString();
  return { id, ...data, createdAt: timestamp, updatedAt: timestamp };
}

function dateInPast(days) {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

function dateFromNow(days, hour = 9) {
  const date = new Date(Date.now() + days * 86_400_000);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

function dayFromNow(days) {
  return dateFromNow(days).slice(0, 10);
}

export async function restoreDemoAccounts() {
  await initializeDatabase();

  const school = await findRecord('schools', schoolId);
  const schoolCreated = !school;
  if (schoolCreated) {
    await createRecord('schools', {
      id: schoolId,
      name: 'Riverside Learning Academy',
      code: 'RLA-2026',
      capacity: 320,
      address: '24 Learning Avenue',
      active: true
    });
  }

  const users = await listRecords('users');
  const passwordHash = await bcrypt.hash(password, 12);
  let created = 0;
  let reset = 0;

  for (const profile of demoUserProfiles) {
    const userProfile = { ...profile };
    delete userProfile.id;
    const existing = users.find(
      (user) => !user.deletedAt && user.email?.toLowerCase() === userProfile.email
    );
    if (!existing) {
      const user = await createRecord('users', {
        ...userProfile,
        passwordHash,
        schoolId,
        active: true
      });
      users.push(user);
      created += 1;
      continue;
    }

    const passwordMatches = existing.passwordHash
      ? await bcrypt.compare(password, existing.passwordHash)
      : false;
    const profileNeedsRecovery = !passwordMatches ||
      existing.schoolId !== schoolId ||
      existing.role !== userProfile.role ||
      existing.name !== userProfile.name ||
      existing.active !== true ||
      existing.teacherId !== userProfile.teacherId ||
      existing.studentId !== userProfile.studentId;
    if (profileNeedsRecovery) {
      await updateRecord('users', existing.id, {
        ...userProfile,
        passwordHash,
        schoolId,
        active: true
      });
      reset += 1;
    }
  }

  return { created, reset, schoolCreated };
}

export async function restoreDemoEnvironment() {
  await initializeDatabase();
  let accountRecovery = { created: 0, reset: 0, schoolCreated: false };
  let database = await readDatabase();

  if (canSeedDemoDataset(database)) {
    const preservedCollections = getCollectionsToPreserve(database);
    await seed({ preserveCollections: preservedCollections });
    return { datasetSeeded: true, preservedCollections, ...accountRecovery };
  }

  accountRecovery = await restoreDemoAccounts();
  database = await readDatabase();
  if (canSeedDemoDataset(database)) {
    const preservedCollections = getCollectionsToPreserve(database);
    await seed({ preserveCollections: preservedCollections });
    return { datasetSeeded: true, preservedCollections, ...accountRecovery };
  }

  return {
    datasetSeeded: false,
    blockedReasons: getDemoDatasetBlockers(database),
    ...accountRecovery
  };
}

export async function seed({ preserveCollections = [] } = {}) {
  await initializeDatabase();
  faker.seed(20261115);
  const passwordHash = await bcrypt.hash(password, 12);

  const school = record(schoolId, {
    name: 'Riverside Learning Academy',
    code: 'RLA-2026',
    capacity: 320,
    address: '24 Learning Avenue'
  });
  const parentId = 'user-parent';
  const studentId = 'student-001';
  const teacherId = 'teacher-001';
  const classes = Array.from({ length: 5 }, (_, index) => record(`class-${index + 1}`, {
    schoolId,
    name: `Grade ${index + 5}${index % 2 === 0 ? 'A' : 'B'}`,
    levelId: `level-${index + 1}`,
    academicYearId: 'year-2026',
    capacity: 24 + index * 2,
    teacherId: index < 2 ? teacherId : `teacher-${index + 1}`
  }));
  const teachers = Array.from({ length: 5 }, (_, index) => record(`teacher-${String(index + 1).padStart(3, '0')}`, {
    schoolId,
    name: index === 0 ? 'Nadia Benali' : faker.person.fullName(),
    email: index === 0 ? 'teacher@demo-school.com' : `staff${index + 1}@demo-school.local`,
    phone: `+216 20 000 ${String(index + 1).padStart(3, '0')}`,
    subjects: index === 0 ? ['Mathematics', 'Science'] : ['Languages'],
    workloadHours: 16 + index * 2
  }));
  const users = demoUserProfiles.map(({ id, ...profile }) =>
    record(id, { ...profile, passwordHash, schoolId, active: true })
  );
  const students = Array.from({ length: 90 }, (_, index) => {
    const number = String(index + 1).padStart(3, '0');
    return record(`student-${number}`, {
      schoolId,
      name: index === 0 ? 'Yasmine Student' : faker.person.fullName(),
      firstName: index === 0 ? 'Yasmine' : faker.person.firstName(),
      lastName: index === 0 ? 'Student' : faker.person.lastName(),
      dateOfBirth: faker.date.birthdate({ min: 10, max: 18, mode: 'age' }).toISOString(),
      gender: index % 2 ? 'female' : 'male',
      classId: index === 0 ? 'class-1' : classes[index % classes.length].id,
      parentId: index < 2 ? parentId : null,
      origin: faker.location.city(),
      enrollmentType: index % 5 === 0 ? 're-enrollment' : 'new',
      status: 'active'
    });
  });
  const assessments = students.flatMap((student, studentIndex) => ['Mathematics', 'Science', 'Languages'].map((subject, index) => record(`${student.id}-grade-${index}`, {
    schoolId, studentId: student.id, subject, trimester: 'T1', score: studentIndex === 0 ? 78 - index * 4 : 55 + ((studentIndex + index * 7) % 40), coefficient: index + 1
  })));
  const attendance = students.flatMap((student, studentIndex) => Array.from({ length: 5 }, (_, index) => record(`${student.id}-attendance-${index}`, {
    schoolId, studentId: student.id, date: dateInPast(index + 1), status: studentIndex === 0 && index > 2 ? 'absent' : (studentIndex % 17 === 0 && index === 1 ? 'absent' : 'present'), justified: index === 3 && studentIndex === 0
  })));
  const payments = students.slice(0, 60).map((student, index) => record(`payment-${String(index + 1).padStart(3, '0')}`, {
    schoolId, studentId: student.id, parentId: student.parentId || parentId, amount: 180 + (index % 4) * 40, expectedAmount: 240, status: index % 6 === 0 ? 'overdue' : 'paid', paidAt: index % 6 === 0 ? null : dateInPast(index + 2)
  }));
  const messages = [record('message-welcome', { schoolId, senderId: 'user-director', title: 'Welcome to the new term', body: 'The Riverside team is ready for a strong and joyful term.', sentAt: dateInPast(2) })];
  const subjects = ['Mathematics', 'Science', 'Languages'].map((name, index) => record(`subject-${index + 1}`, { schoolId, name }));
  const homework = Array.from({ length: 36 }, (_, index) => {
    const classId = classes[index % classes.length].id;
    const classStudents = students.filter((student) => student.classId === classId);
    const dueIn = (index % 9) - 3;
    return record(`homework-${String(index + 1).padStart(3, '0')}`, {
      schoolId,
      classId,
      subjectId: subjects[index % subjects.length].id,
      teacherId: classes[index % classes.length].teacherId,
      title: `${subjects[index % subjects.length].name} practice ${index + 1}`,
      description: 'Complete the guided exercises and explain your reasoning in your notebook.',
      instructions: 'Read the lesson, solve the assigned questions, and upload a photo or PDF before the deadline.',
      attachments: [`lesson-${(index % 4) + 1}.pdf`],
      assignedDate: dayFromNow(dueIn - 7),
      dueDate: dayFromNow(dueIn),
      status: dueIn < -1 ? 'closed' : 'active',
      submissions: classStudents.slice(0, 8).map((student, studentIndex) => ({
        studentId: student.id,
        status: studentIndex % 4 === 0 ? 'graded' : studentIndex % 3 === 0 ? 'submitted' : dueIn < 0 ? 'late' : 'not started',
        fileName: studentIndex % 3 === 0 ? `work-${student.id}.pdf` : null,
        submittedAt: studentIndex % 3 === 0 ? dateInPast(Math.max(1, index % 5)) : null,
        grade: studentIndex % 4 === 0 ? 14 + (studentIndex % 6) : null,
        feedback: studentIndex % 4 === 0 ? 'Good reasoning and clear presentation.' : null
      }))
    });
  });
  const evaluations = Array.from({ length: 18 }, (_, index) => record(`evaluation-${String(index + 1).padStart(3, '0')}`, {
    schoolId,
    classId: classes[index % classes.length].id,
    subjectId: subjects[index % subjects.length].id,
    teacherId: classes[index % classes.length].teacherId,
    type: ['controle', 'devoir surveille', 'examen', 'oral de synthese'][index % 4],
    title: `${subjects[index % subjects.length].name} evaluation ${index + 1}`,
    date: dayFromNow(index < 7 ? index - 8 : index - 2),
    startTime: `${String(8 + (index % 4) * 2).padStart(2, '0')}:00`,
    duration: 60 + (index % 2) * 30,
    room: `Room ${101 + (index % 5)}`,
    chapters: `Units ${(index % 4) + 1}-${(index % 4) + 2}`,
    coefficient: (index % 3) + 1,
    status: index < 8 ? 'done' : 'scheduled',
    grades: index < 8 ? students.filter((student) => student.classId === classes[index % classes.length].id).slice(0, 10).map((student, gradeIndex) => ({ studentId: student.id, score: 10 + ((gradeIndex + index) % 9) })) : []
  }));
  const events = Array.from({ length: 12 }, (_, index) => record(`event-${String(index + 1).padStart(3, '0')}`, {
    schoolId,
    title: ['Parent meeting', 'Term break', 'Science fair', 'Staff workshop'][index % 4],
    type: ['meeting', 'holiday', 'school-event', 'meeting'][index % 4],
    start: dateFromNow(index - 2, 10),
    end: dateFromNow(index - 2, 12),
    classId: index % 2 === 0 ? classes[index % classes.length].id : null,
    description: 'A scheduled school activity for the Riverside community.',
    color: ['#5b4b8a', '#2a9d8f', '#ef8354', '#e9c46a'][index % 4]
  }));
  const expenses = Array.from({ length: 8 }, (_, index) => record(`expense-${index + 1}`, {
    schoolId,
    title: ['Utilities', 'Learning materials', 'Transport', 'Maintenance'][index % 4],
    amount: 220 + index * 75,
    date: dayFromNow(-index * 4),
    category: ['operations', 'academic', 'operations', 'facilities'][index % 4],
    status: 'approved'
  }));
  const timetable = classes.slice(0, 3).flatMap((classRecord, classIndex) => [0, 1, 2].map((day, period) => record(`timetable-${classIndex}-${period}`, {
    schoolId,
    classId: classRecord.id,
    teacherId: classRecord.teacherId,
    subjectId: subjects[period % subjects.length].id,
    dayOfWeek: day + 1,
    startTime: `${String(8 + period * 2).padStart(2, '0')}:00`,
    endTime: `${String(9 + period * 2).padStart(2, '0')}:00`,
    room: `Room ${101 + classIndex}`
  })));
  const complaints = [record('complaint-001', {
    schoolId,
    createdBy: parentId,
    title: 'Request for transport information',
    description: 'Please share the updated afternoon transport schedule.',
    status: 'open',
    createdAt: dateInPast(2)
  })];
  const auditLogs = [record('audit-001', { schoolId, userId: 'user-admin', action: 'seed.completed', entity: 'school', createdAt: dateInPast(1) })];
  const notifications = users.map((user, index) => record(`notification-${user.id}`, {
    schoolId, userId: user.id, type: index % 2 ? 'announcement' : 'risk', title: index % 2 ? 'Welcome to Riverside' : 'A student needs support', text: index % 2 ? 'Your latest school announcement is ready to read.' : 'Review the latest early-warning signal.', relatedPath: index % 2 ? '/messages' : '/students', sentAt: dateInPast(index), readAt: index === 0 ? null : dateInPast(1)
  }));
  const alerts = [record('alert-yasmine', { schoolId, studentId, title: 'Yasmine may need support', severity: 'medium', score: 48, reasons: ['2 recent absences', 'Grade trend is declining'], status: 'open' })];

  if (!preserveCollections.includes('users')) {
    await replaceCollection('users', users);
  }
  if (!preserveCollections.includes('schools')) {
    await replaceCollection('schools', [school]);
  }
  await replaceCollection('academicYears', [record('year-2026', { schoolId, label: '2025-2026', active: true })]);
  await replaceCollection('levels', Array.from({ length: 5 }, (_, index) => record(`level-${index + 1}`, { schoolId, name: `Grade ${index + 5}` })));
  await replaceCollection('classes', classes);
  await replaceCollection('teachers', teachers);
  await replaceCollection('students', students);
  await replaceCollection('subjects', subjects);
  await replaceCollection('attendance', attendance);
  await replaceCollection('assessments', assessments);
  await replaceCollection('payments', payments);
  await replaceCollection('messages', messages);
  await replaceCollection('homework', homework);
  await replaceCollection('evaluations', evaluations);
  await replaceCollection('expenses', expenses);
  await replaceCollection('timetable', timetable);
  await replaceCollection('complaints', complaints);
  for (const [collection, records] of Object.entries({
    auditLogs,
    notifications,
    alerts,
    events
  })) {
    if (!preserveCollections.includes(collection)) {
      await replaceCollection(collection, records);
    }
  }

  console.table(demoUserProfiles.map(({ role, email }) => ({ role, email })));
  console.log(`Seeded one demo school, ${students.length} students, ${teachers.length} teachers, ${classes.length} classes.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seed().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
