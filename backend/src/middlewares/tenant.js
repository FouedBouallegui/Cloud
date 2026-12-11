export function tenantFilter(req) {
  if (req.user?.role === 'SuperAdmin') return {};

  const filters = { schoolId: req.schoolId };
  if (req.user?.role === 'Parent') {
    if (req.resourceCollection === 'students' || req.resourceCollection === 'payments') {
      filters.parentId = req.user.id;
    }
  }
  if (req.user?.role === 'Student') {
    if (['students', 'attendance', 'assessments'].includes(req.resourceCollection)) {
      filters[req.resourceCollection === 'students' ? 'id' : 'studentId'] = req.user.studentId;
    }
  }
  if (req.user?.role === 'Teacher' && req.resourceCollection === 'classes') {
    filters.teacherId = req.user.teacherId;
  }
  return filters;
}
