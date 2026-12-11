import { ApiError } from '../utils/ApiError.js';
import {
  createRecord,
  findRecord,
  listRecords,
  queryRecords,
  updateRecord
} from '../utils/repository.js';

const active = (records) => records.filter((record) => !record.deletedAt);

function assertSchool(record, schoolId) {
  if (!record || record.schoolId !== schoolId || record.deletedAt) {
    throw new ApiError(404, 'Record not found');
  }
  return record;
}

export async function listStudents(schoolId, query, user) {
  const filters = { schoolId };
  if (query.classId) filters.classId = query.classId;
  if (query.status) filters.status = query.status;
  if (user?.role === 'Parent') filters.parentId = user.id;
  if (user?.role === 'Student') filters.id = user.studentId;
  if (user?.role === 'Teacher') {
    const assigned = active(await listRecords('classes', { schoolId, teacherId: user.teacherId }));
    filters.classId = query.classId || assigned[0]?.id || '__none__';
  } else if (query.parentId) filters.parentId = query.parentId;
  return queryRecords('students', { filters, ...query });
}

function assertStudentAccess(student, user) {
  if (user?.role === 'Parent' && student.parentId !== user.id) throw new ApiError(403, 'You can only view your children');
  if (user?.role === 'Student' && student.id !== user.studentId) throw new ApiError(403, 'You can only view your own record');
}

export async function getStudent(schoolId, id, user) {
  const student = assertSchool(await findRecord('students', id), schoolId);
  assertStudentAccess(student, user);
  const [classes, parents, assessments, attendance, payments] = await Promise.all([
    listRecords('classes', { schoolId }),
    listRecords('users', { id: student.parentId }),
    listRecords('assessments', { schoolId, studentId: id }),
    listRecords('attendance', { schoolId, studentId: id }),
    listRecords('payments', { schoolId, studentId: id })
  ]);
  return {
    ...student,
    class: classes.find((item) => item.id === student.classId) || null,
    parent: parents[0] || null,
    assessments: active(assessments),
    attendance: active(attendance),
    payments: active(payments)
  };
}

export async function createStudent(schoolId, input) {
  const classRecord = assertSchool(await findRecord('classes', input.classId), schoolId);
  const parent = input.parentId ? assertSchool(await findRecord('users', input.parentId), schoolId) : null;
  if (parent && parent.role !== 'Parent') throw new ApiError(400, 'Selected user is not a parent');
  const student = await createRecord('students', {
    schoolId,
    name: input.name || `${input.firstName} ${input.lastName}`,
    firstName: input.firstName,
    lastName: input.lastName,
    dateOfBirth: input.dateOfBirth,
    gender: input.gender,
    classId: classRecord.id,
    parentId: parent?.id || null,
    origin: input.origin,
    enrollmentType: input.enrollmentType || 'new',
    status: input.status || 'active'
  });
  return getStudent(schoolId, student.id, { role: 'School Admin' });
}

export async function updateStudent(schoolId, id, input) {
  const existing = assertSchool(await findRecord('students', id), schoolId);
  if (input.classId) assertSchool(await findRecord('classes', input.classId), schoolId);
  if (input.parentId) {
    const parent = assertSchool(await findRecord('users', input.parentId), schoolId);
    if (parent.role !== 'Parent') throw new ApiError(400, 'Selected user is not a parent');
  }
  await updateRecord('students', id, {
    ...input,
    name: input.firstName || input.lastName
      ? `${input.firstName || existing.firstName || ''} ${input.lastName || existing.lastName || ''}`.trim()
      : existing.name
  });
  return getStudent(schoolId, id, { role: 'School Admin' });
}

export async function deleteStudent(schoolId, id) {
  const student = assertSchool(await findRecord('students', id), schoolId);
  await updateRecord('students', id, { deletedAt: new Date().toISOString(), status: 'deleted' });
  return student;
}

export async function listTeachers(schoolId, query) {
  return queryRecords('teachers', { filters: { schoolId }, ...query });
}

export async function getTeacher(schoolId, id) {
  const teacher = assertSchool(await findRecord('teachers', id), schoolId);
  const classes = active(await listRecords('classes', { schoolId, teacherId: id }));
  return { ...teacher, classes };
}

export async function saveTeacher(schoolId, id, input) {
  if (id) {
    assertSchool(await findRecord('teachers', id), schoolId);
    await updateRecord('teachers', id, { ...input, schoolId });
    return getTeacher(schoolId, id);
  }
  const teacher = await createRecord('teachers', { ...input, schoolId });
  return getTeacher(schoolId, teacher.id);
}

export async function deleteTeacher(schoolId, id) {
  const teacher = assertSchool(await findRecord('teachers', id), schoolId);
  const assignedClasses = await listRecords('classes', { schoolId, teacherId: id });
  if (assignedClasses.some((item) => !item.deletedAt)) {
    throw new ApiError(409, 'Reassign this teacher before deleting them');
  }
  await updateRecord('teachers', id, { deletedAt: new Date().toISOString() });
  return teacher;
}

export async function listClasses(schoolId, query) {
  const result = await queryRecords('classes', { filters: { schoolId }, ...query });
  const students = await listRecords('students', { schoolId });
  return {
    ...result,
    records: result.records.map((item) => {
      const count = active(students).filter((student) => student.classId === item.id).length;
      return { ...item, studentCount: count, capacityStatus: count > item.capacity ? 'over' : 'within' };
    })
  };
}

export async function getClass(schoolId, id) {
  const classRecord = assertSchool(await findRecord('classes', id), schoolId);
  const [students, teachers, subjects] = await Promise.all([
    listRecords('students', { schoolId, classId: id }),
    listRecords('teachers', { schoolId }),
    listRecords('subjects', { schoolId })
  ]);
  return {
    ...classRecord,
    students: active(students),
    teacher: teachers.find((teacher) => teacher.id === classRecord.teacherId) || null,
    subjects: active(subjects).filter((subject) => subject.classId === id)
  };
}

export async function saveClass(schoolId, id, input) {
  if (input.teacherId) assertSchool(await findRecord('teachers', input.teacherId), schoolId);
  if (id) {
    assertSchool(await findRecord('classes', id), schoolId);
    await updateRecord('classes', id, { ...input, schoolId });
    return getClass(schoolId, id);
  }
  const classRecord = await createRecord('classes', { ...input, schoolId });
  return getClass(schoolId, classRecord.id);
}

export async function deleteClass(schoolId, id) {
  assertSchool(await findRecord('classes', id), schoolId);
  const students = active(await listRecords('students', { schoolId, classId: id }));
  if (students.length) throw new ApiError(409, 'Reassign students before deleting this class');
  await updateRecord('classes', id, { deletedAt: new Date().toISOString() });
}

export async function getFormOptions(schoolId) {
  const [classes, parents, teachers, levels, academicYears, subjects] = await Promise.all([
    listRecords('classes', { schoolId }),
    listRecords('users', { schoolId }),
    listRecords('teachers', { schoolId }),
    listRecords('levels', { schoolId }),
    listRecords('academicYears', { schoolId }),
    listRecords('subjects', { schoolId })
  ]);
  return {
    classes: active(classes),
    parents: active(parents).filter((item) => item.role === 'Parent'),
    teachers: active(teachers),
    levels: active(levels),
    academicYears: active(academicYears),
    subjects: active(subjects)
  };
}
