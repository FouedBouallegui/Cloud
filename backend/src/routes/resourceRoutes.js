import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';
import { resourceHandlers } from '../controllers/resourceController.js';

const definitions = [
  ['users', ['School Admin', 'Director']],
  ['schools', ['SuperAdmin', 'School Admin', 'Director']],
  ['academicYears', ['SuperAdmin', 'School Admin', 'Director']],
  ['levels', ['SuperAdmin', 'School Admin', 'Director']],
  ['students', ['SuperAdmin', 'School Admin', 'Director', 'Teacher', 'Parent', 'Student']],
  ['teachers', ['SuperAdmin', 'School Admin', 'Director']],
  ['classes', ['SuperAdmin', 'School Admin', 'Director', 'Teacher']],
  ['subjects', ['SuperAdmin', 'School Admin', 'Director', 'Teacher']],
  ['timetable', ['SuperAdmin', 'School Admin', 'Director', 'Teacher', 'Student', 'Parent']],
  ['attendance', ['SuperAdmin', 'School Admin', 'Director', 'Teacher']],
  ['assessments', ['SuperAdmin', 'School Admin', 'Director', 'Teacher', 'Parent', 'Student']],
  ['payments', ['SuperAdmin', 'School Admin', 'Accountant', 'Parent']],
  ['messages', ['SuperAdmin', 'School Admin', 'Director', 'Teacher', 'Parent', 'Student']],
  ['notifications', ['SuperAdmin', 'School Admin', 'Director', 'Teacher', 'Parent', 'Student']],
  ['complaints', ['SuperAdmin', 'School Admin', 'Director', 'Parent']],
  ['alerts', ['SuperAdmin', 'School Admin', 'Director']],
  ['expenses', ['SuperAdmin', 'School Admin', 'Accountant']],
  ['auditLogs', ['SuperAdmin', 'School Admin']]
];

const router = Router();
router.use(authenticate);

for (const [collection, roles] of definitions) {
  const handlers = resourceHandlers(collection);
  router.get(`/${collection}`, authorize(...roles), handlers.list);
  router.post(`/${collection}`, authorize(...roles), handlers.create);
  router.patch(`/${collection}/:id`, authorize(...roles), handlers.update);
  router.delete(`/${collection}/:id`, authorize(...roles), handlers.remove);
}

export default router;
