import { listRecords } from '../utils/repository.js';

function scoped(records, schoolId) {
  return schoolId ? records.filter((record) => record.schoolId === schoolId) : records;
}

export async function getOverview(schoolId) {
  const database = {
    students: scoped(await listRecords('students'), schoolId).filter((r) => !r.deletedAt),
    teachers: scoped(await listRecords('teachers'), schoolId).filter((r) => !r.deletedAt),
    parents: scoped(await listRecords('users'), schoolId).filter((r) => r.role === 'Parent' && !r.deletedAt),
    classes: scoped(await listRecords('classes'), schoolId).filter((r) => !r.deletedAt),
    payments: scoped(await listRecords('payments'), schoolId).filter((r) => !r.deletedAt),
    attendance: scoped(await listRecords('attendance'), schoolId).filter((r) => !r.deletedAt),
    assessments: scoped(await listRecords('assessments'), schoolId).filter((r) => !r.deletedAt)
  };
  const collected = database.payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const present = database.attendance.filter((item) => item.status === 'present').length;
  const average = database.assessments.length
    ? database.assessments.reduce((sum, item) => sum + Number(item.score || 0), 0) / database.assessments.length
    : 0;

  return {
    counts: {
      students: database.students.length,
      teachers: database.teachers.length,
      parents: database.parents.length,
      classes: database.classes.length
    },
    finance: { collected, paymentCount: database.payments.length },
    attendance: {
      total: database.attendance.length,
      present,
      rate: database.attendance.length ? Math.round((present / database.attendance.length) * 100) : 0
    },
    pedagogy: { assessments: database.assessments.length, average: Number(average.toFixed(2)) }
  };
}

export async function getRiskAlerts(schoolId) {
  const students = scoped(await listRecords('students'), schoolId);
  const attendance = scoped(await listRecords('attendance'), schoolId);
  const assessments = scoped(await listRecords('assessments'), schoolId);
  return students.map((student) => {
    const absences = attendance.filter((item) => item.studentId === student.id && item.status === 'absent').length;
    const grades = assessments.filter((item) => item.studentId === student.id);
    const average = grades.length
      ? grades.reduce((sum, item) => sum + Number(item.score || 0), 0) / grades.length
      : 0;
    const score = Math.min(100, absences * 12 + Math.max(0, 50 - average));
    return {
      studentId: student.id,
      studentName: student.name,
      score: Math.round(score),
      severity: score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low',
      reasons: [
        ...(absences ? [`${absences} absence(s)`] : []),
        ...(average < 50 ? ['Average below passing threshold'] : [])
      ]
    };
  }).filter((alert) => alert.score > 0).sort((a, b) => b.score - a.score);
}

export async function getRoleDashboard(user) {
  const schoolId = user.schoolId;
  const overview = await getOverview(schoolId);
  const [students, classes, teachers, payments, assessments, attendance, messages, homework, evaluations, events] = await Promise.all([
    listRecords('students', { schoolId }),
    listRecords('classes', { schoolId }),
    listRecords('teachers', { schoolId }),
    listRecords('payments', { schoolId }),
    listRecords('assessments', { schoolId }),
    listRecords('attendance', { schoolId }),
    listRecords('messages', { schoolId }),
    listRecords('homework', { schoolId }),
    listRecords('evaluations', { schoolId }),
    listRecords('events', { schoolId })
  ]);
  const activeStudents = students.filter((item) => !item.deletedAt);
  const activeHomework = homework.filter((item) => !item.deletedAt);
  const activeEvaluations = evaluations.filter((item) => !item.deletedAt);
  const upcoming = (items, dateField) => items.filter((item) => new Date(item[dateField]) >= new Date()).sort((a, b) => String(a[dateField]).localeCompare(String(b[dateField]))).slice(0, 6);

  if (user.role === 'Teacher') {
    const myClasses = classes.filter((item) => item.teacherId === user.teacherId && !item.deletedAt);
    const classIds = myClasses.map((item) => item.id);
    return {
      role: user.role,
      overview,
      classes: myClasses,
      students: activeStudents.filter((item) => classIds.includes(item.classId)),
      homework: activeHomework.filter((item) => classIds.includes(item.classId)).slice(0, 8),
      evaluations: activeEvaluations.filter((item) => classIds.includes(item.classId)),
      upcomingEvaluations: upcoming(activeEvaluations.filter((item) => classIds.includes(item.classId)), 'date'),
      events: events.filter((item) => !item.deletedAt && (!item.classId || classIds.includes(item.classId))).slice(0, 8),
      support: (await getRiskAlerts(schoolId)).filter((risk) => {
        const student = activeStudents.find((item) => item.id === risk.studentId);
        return student && classIds.includes(student.classId);
      }).slice(0, 8)
    };
  }

  if (user.role === 'Accountant') {
    const paid = payments.filter((item) => item.status === 'paid');
    const overdue = payments.filter((item) => item.status === 'overdue');
    return {
      role: user.role,
      finance: {
        expected: payments.reduce((sum, item) => sum + Number(item.expectedAmount || item.amount || 0), 0),
        collected: paid.reduce((sum, item) => sum + Number(item.amount || 0), 0),
        overdue: overdue.reduce((sum, item) => sum + Number(item.amount || 0), 0),
        latePayers: overdue.length,
        recentPayments: payments.slice(-6).reverse()
      },
      upcomingEvaluations: upcoming(activeEvaluations, 'date'),
      events: events.filter((item) => !item.deletedAt).slice(0, 8)
    };
  }

  if (user.role === 'Parent') {
    const children = activeStudents.filter((item) => item.parentId === user.id);
    const childIds = children.map((item) => item.id);
    return {
      role: user.role,
      children,
      grades: assessments.filter((item) => childIds.includes(item.studentId)),
      absences: attendance.filter((item) => childIds.includes(item.studentId) && item.status === 'absent'),
      balanceDue: payments.filter((item) => childIds.includes(item.studentId) && item.status === 'overdue').reduce((sum, item) => sum + Number(item.amount || 0), 0),
      announcements: messages.slice(0, 5),
      homework: activeHomework.filter((item) => children.some((child) => child.classId === item.classId)).slice(0, 8),
      evaluations: activeEvaluations.filter((item) => children.some((child) => child.classId === item.classId)),
      upcomingEvaluations: upcoming(activeEvaluations.filter((item) => children.some((child) => child.classId === item.classId)), 'date'),
      events: events.filter((item) => !item.deletedAt).slice(0, 8)
    };
  }

  if (user.role === 'Student') {
    const student = activeStudents.find((item) => item.id === user.studentId);
    return {
      role: user.role,
      student,
      grades: assessments.filter((item) => item.studentId === user.studentId),
      attendance: attendance.filter((item) => item.studentId === user.studentId),
      timetable: [],
      homework: activeHomework.filter((item) => item.classId === student?.classId),
      evaluations: activeEvaluations.filter((item) => item.classId === student?.classId),
      upcomingEvaluations: upcoming(activeEvaluations.filter((item) => item.classId === student?.classId), 'date'),
      events: events.filter((item) => !item.deletedAt && (!item.classId || item.classId === student?.classId)).slice(0, 8)
    };
  }

  return {
    role: user.role,
    overview,
    risks: user.role === 'Director' ? await getRiskAlerts(schoolId) : [],
    onboarding: [
      { key: 'classes', label: 'Create your classes', done: classes.length > 0 },
      { key: 'teachers', label: 'Add your teaching team', done: teachers.length > 0 },
      { key: 'students', label: 'Import your students', done: activeStudents.length > 0 }
    ],
    alerts: (await listRecords('alerts', { schoolId })).filter((item) => item.status !== 'resolved').slice(0, 6)
    ,homework: activeHomework.slice(0, 8)
    ,evaluations: activeEvaluations
    ,upcomingEvaluations: upcoming(activeEvaluations, 'date')
    ,events: events.filter((item) => !item.deletedAt).slice(0, 8)
  };
}
