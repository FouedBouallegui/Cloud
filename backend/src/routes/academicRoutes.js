import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';
import { academicControllers as c } from '../controllers/academicController.js';

const router = Router();
router.use(authenticate);

router.get('/options', authorize('School Admin', 'Director', 'Teacher', 'Accountant', 'Parent', 'Student'), c.formOptions);

router.get('/students', authorize('School Admin', 'Director', 'Teacher', 'Parent', 'Student'), c.listStudents);
router.get('/students/:id', authorize('School Admin', 'Director', 'Teacher', 'Parent', 'Student'), c.getStudent);
router.post('/students', authorize('School Admin', 'Director'), c.createStudent);
router.patch('/students/:id', authorize('School Admin', 'Director'), c.updateStudent);
router.delete('/students/:id', authorize('School Admin', 'Director'), c.deleteStudent);

router.get('/teachers', authorize('School Admin', 'Director', 'Teacher'), c.listTeachers);
router.get('/teachers/:id', authorize('School Admin', 'Director', 'Teacher'), c.getTeacher);
router.post('/teachers', authorize('School Admin', 'Director'), c.saveTeacher);
router.patch('/teachers/:id', authorize('School Admin', 'Director'), c.saveTeacher);
router.delete('/teachers/:id', authorize('School Admin', 'Director'), c.deleteTeacher);

router.get('/classes', authorize('School Admin', 'Director', 'Teacher'), c.listClasses);
router.get('/classes/:id', authorize('School Admin', 'Director', 'Teacher'), c.getClass);
router.post('/classes', authorize('School Admin', 'Director'), c.saveClass);
router.patch('/classes/:id', authorize('School Admin', 'Director'), c.saveClass);
router.delete('/classes/:id', authorize('School Admin', 'Director'), c.deleteClass);

export default router;
