import { ApiError } from '../utils/ApiError.js';
import { createRecord, deleteRecord, findRecord, listRecords, queryRecords, updateRecord } from '../utils/repository.js';
import { createNotification } from './notificationService.js';

const active = (items) => items.filter((item) => !item.deletedAt);

async function context(user) {
  const [students, classes] = await Promise.all([
    listRecords('students', { schoolId: user.schoolId }),
    listRecords('classes', { schoolId: user.schoolId })
  ]);
  const visibleStudents = active(students).filter((student) => {
    if (user.role === 'Student') return student.id === user.studentId;
    if (user.role === 'Parent') return student.parentId === user.id;
    if (user.role === 'Teacher') return classes.some((item) => item.id === student.classId && item.teacherId === user.teacherId);
    return true;
  });
  return { students: visibleStudents, classes: active(classes) };
}

function canManage(user) {
  return ['School Admin', 'Director', 'Teacher'].includes(user.role);
}

function assertSchool(record, schoolId) {
  if (!record || record.schoolId !== schoolId || record.deletedAt) throw new ApiError(404, 'Record not found');
  return record;
}

function assertVisible(record, user, classes, students) {
  if (['School Admin', 'Director'].includes(user.role)) return;
  if (user.role === 'Teacher' && (!classes.some((item) => item.id === record.classId && item.teacherId === user.teacherId))) {
    throw new ApiError(403, 'You can only view your classes');
  }
  if (user.role === 'Student' && !students.some((item) => item.id === user.studentId && item.classId === record.classId)) {
    throw new ApiError(403, 'You can only view your class');
  }
  if (user.role === 'Parent' && !students.some((item) => item.classId === record.classId)) {
    throw new ApiError(403, 'You can only view your children');
  }
}

async function notifyClass(schoolId, classId, title, text, relatedPath) {
  const students = active(await listRecords('students', { schoolId, classId }));
  const users = await listRecords('users', { schoolId });
  const ids = new Set();
  for (const student of students) {
    if (student.parentId) ids.add(student.parentId);
    const account = users.find((user) => user.studentId === student.id);
    if (account) ids.add(account.id);
  }
  await Promise.all([...ids].map((userId) => createNotification({ schoolId, userId, title, text, relatedPath, type: 'academic' })));
}

export async function listHomework(user, query = {}) {
  const { students, classes } = await context(user);
  const filters = { schoolId: user.schoolId };
  if (query.classId) filters.classId = query.classId;
  const result = await queryRecords('homework', { filters, ...query });
  const records = result.records.filter((item) => {
    if (user.role === 'Student' || user.role === 'Parent') return students.some((student) => student.classId === item.classId);
    if (user.role === 'Teacher') return classes.some((itemClass) => itemClass.id === item.classId && itemClass.teacherId === user.teacherId);
    return true;
  }).map((item) => ({
    ...item,
    submissions: user.role === 'Student'
      ? (item.submissions || []).filter((submission) => submission.studentId === user.studentId)
      : item.submissions || []
  }));
  return { records, meta: { ...result.meta, total: records.length, pages: Math.ceil(records.length / result.meta.limit) } };
}

export async function getHomework(user, id) {
  const { students, classes } = await context(user);
  const item = assertSchool(await findRecord('homework', id), user.schoolId);
  assertVisible(item, user, classes, students);
  return item;
}

export async function saveHomework(user, id, input) {
  if (!canManage(user)) throw new ApiError(403, 'You cannot manage homework');
  const classes = active(await listRecords('classes', { schoolId: user.schoolId }));
  const classRecord = assertSchool(classes.find((item) => item.id === input.classId), user.schoolId);
  if (user.role === 'Teacher' && classRecord.teacherId !== user.teacherId) throw new ApiError(403, 'You can only manage your classes');
  const payload = {
    schoolId: user.schoolId,
    classId: input.classId,
    subjectId: input.subjectId || null,
    teacherId: input.teacherId || user.teacherId || null,
    title: input.title,
    description: input.description || '',
    instructions: input.instructions || input.description || '',
    attachments: Array.isArray(input.attachments) ? input.attachments : [],
    assignedDate: input.assignedDate || new Date().toISOString(),
    dueDate: input.dueDate,
    status: input.status || 'active',
    submissions: input.submissions || []
  };
  const item = id ? await updateRecord('homework', id, payload) : await createRecord('homework', payload);
  if (!item) throw new ApiError(404, 'Homework not found');
  await notifyClass(user.schoolId, item.classId, id ? 'Homework updated' : 'New homework assigned', item.title, '/homework');
  return item;
}

export async function removeHomework(user, id) {
  if (!canManage(user)) throw new ApiError(403, 'You cannot delete homework');
  const item = assertSchool(await findRecord('homework', id), user.schoolId);
  if (user.role === 'Teacher') {
    const classRecord = await findRecord('classes', item.classId);
    if (classRecord?.teacherId !== user.teacherId) throw new ApiError(403, 'You can only manage your classes');
  }
  await deleteRecord('homework', id);
  return item;
}

export async function submitHomework(user, id, input) {
  if (!['Student', 'Parent'].includes(user.role)) throw new ApiError(403, 'Only a student or parent can submit homework');
  const item = await getHomework(user, id);
  const studentId = user.role === 'Student' ? user.studentId : input.studentId;
  const submissions = [...(item.submissions || [])];
  const existing = submissions.find((submission) => submission.studentId === studentId);
  const submission = { studentId, status: input.status || 'submitted', fileName: input.fileName || 'submission.txt', submittedAt: new Date().toISOString(), feedback: input.feedback || null, grade: input.grade ?? null };
  if (existing) Object.assign(existing, submission);
  else submissions.push(submission);
  return updateRecord('homework', id, { submissions });
}

export async function listEvaluations(user, query = {}) {
  const { students, classes } = await context(user);
  const result = await queryRecords('evaluations', { filters: { schoolId: user.schoolId, ...(query.classId ? { classId: query.classId } : {}) }, ...query });
  const records = result.records.filter((item) => {
    if (user.role === 'Teacher') return classes.some((itemClass) => itemClass.id === item.classId && itemClass.teacherId === user.teacherId);
    if (user.role === 'Student' || user.role === 'Parent') return students.some((student) => student.classId === item.classId);
    return true;
  });
  return { records, meta: { ...result.meta, total: records.length } };
}

export async function saveEvaluation(user, id, input) {
  if (!canManage(user)) throw new ApiError(403, 'You cannot manage evaluations');
  const classRecord = assertSchool(await findRecord('classes', input.classId), user.schoolId);
  if (user.role === 'Teacher' && classRecord.teacherId !== user.teacherId) throw new ApiError(403, 'You can only manage your classes');
  const all = active(await listRecords('evaluations', { schoolId: user.schoolId }));
  const conflict = all.find((item) => item.id !== id && item.classId === input.classId && item.date === input.date && item.startTime === input.startTime);
  if (conflict) throw new ApiError(409, 'This class already has an evaluation at that time');
  const roomConflict = all.find((item) => item.id !== id && item.room && item.room === input.room && item.date === input.date && item.startTime === input.startTime);
  if (roomConflict) throw new ApiError(409, 'This room is already booked at that time');
  const item = id
    ? await updateRecord('evaluations', id, { ...input, schoolId: user.schoolId })
    : await createRecord('evaluations', { ...input, schoolId: user.schoolId, status: input.status || 'scheduled', grades: input.grades || [] });
  if (!item) throw new ApiError(404, 'Evaluation not found');
  await notifyClass(user.schoolId, item.classId, id ? 'Evaluation updated' : 'New evaluation scheduled', item.title, '/evaluations');
  return item;
}

export async function removeEvaluation(user, id) {
  if (!canManage(user)) throw new ApiError(403, 'You cannot delete evaluations');
  const item = assertSchool(await findRecord('evaluations', id), user.schoolId);
  await deleteRecord('evaluations', id);
  return item;
}

export async function saveEvaluationGrades(user, id, grades) {
  const item = assertSchool(await findRecord('evaluations', id), user.schoolId);
  const { classes } = await context(user);
  assertVisible(item, user, classes, []);
  if (!['Teacher', 'School Admin', 'Director'].includes(user.role)) throw new ApiError(403, 'You cannot enter grades');
  return updateRecord('evaluations', id, { grades, status: 'graded' });
}

export async function listEvents(user, query = {}) {
  const { students, classes } = await context(user);
  const [events, homework, evaluations] = await Promise.all([
    queryRecords('events', { filters: { schoolId: user.schoolId }, ...query }),
    listRecords('homework', { schoolId: user.schoolId }),
    listRecords('evaluations', { schoolId: user.schoolId })
  ]);
  const classIds = user.role === 'Teacher'
    ? classes.filter((item) => item.teacherId === user.teacherId).map((item) => item.id)
    : students.map((student) => student.classId);
  const visible = (item) => ['School Admin', 'Director'].includes(user.role) || classIds.includes(item.classId);
  const records = [
    ...events.records.filter(visible),
    ...active(homework).filter(visible).map((item) => ({ id: `homework-${item.id}`, title: item.title, type: 'homework', start: item.dueDate, end: item.dueDate, classId: item.classId, subjectId: item.subjectId, color: '#ef8354', relatedId: item.id })),
    ...active(evaluations).filter(visible).map((item) => ({ id: `evaluation-${item.id}`, title: item.title, type: item.type || 'evaluation', start: `${item.date}T${item.startTime || '09:00'}`, end: `${item.date}T${item.startTime || '10:00'}`, classId: item.classId, subjectId: item.subjectId, color: '#5b4b8a', relatedId: item.id, room: item.room }))
  ];
  return { records, meta: { total: records.length } };
}

export async function saveEvent(user, id, input) {
  if (!['School Admin', 'Director', 'Teacher'].includes(user.role)) throw new ApiError(403, 'You cannot manage events');
  if (user.role === 'Teacher' && input.classId) {
    const classRecord = await findRecord('classes', input.classId);
    if (classRecord?.teacherId !== user.teacherId) throw new ApiError(403, 'You can only manage your classes');
  }
  const item = id ? await updateRecord('events', id, { ...input, schoolId: user.schoolId }) : await createRecord('events', { ...input, schoolId: user.schoolId });
  return item;
}

export async function removeEvent(user, id) {
  if (!['School Admin', 'Director'].includes(user.role)) throw new ApiError(403, 'You cannot delete school events');
  return deleteRecord('events', id);
}
