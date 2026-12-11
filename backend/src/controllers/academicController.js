import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';
import * as academicService from '../services/academicService.js';

export const academicControllers = {
  listStudents: asyncHandler(async (req, res) => {
    const result = await academicService.listStudents(req.schoolId, req.query, req.user);
    res.json(successResponse({ data: result.records, meta: result.meta }));
  }),
  getStudent: asyncHandler(async (req, res) => res.json(successResponse({ data: await academicService.getStudent(req.schoolId, req.params.id, req.user) }))),
  createStudent: asyncHandler(async (req, res) => res.status(201).json(successResponse({ message: 'Student created', data: await academicService.createStudent(req.schoolId, req.body) }))),
  updateStudent: asyncHandler(async (req, res) => res.json(successResponse({ message: 'Student updated', data: await academicService.updateStudent(req.schoolId, req.params.id, req.body) }))),
  deleteStudent: asyncHandler(async (req, res) => res.json(successResponse({ message: 'Student deleted', data: await academicService.deleteStudent(req.schoolId, req.params.id) }))),
  listTeachers: asyncHandler(async (req, res) => { const result = await academicService.listTeachers(req.schoolId, req.query); res.json(successResponse({ data: result.records, meta: result.meta })); }),
  getTeacher: asyncHandler(async (req, res) => res.json(successResponse({ data: await academicService.getTeacher(req.schoolId, req.params.id) }))),
  saveTeacher: asyncHandler(async (req, res) => res.status(req.params.id ? 200 : 201).json(successResponse({ message: req.params.id ? 'Teacher updated' : 'Teacher created', data: await academicService.saveTeacher(req.schoolId, req.params.id, req.body) }))),
  deleteTeacher: asyncHandler(async (req, res) => res.json(successResponse({ message: 'Teacher deleted', data: await academicService.deleteTeacher(req.schoolId, req.params.id) }))),
  listClasses: asyncHandler(async (req, res) => { const result = await academicService.listClasses(req.schoolId, req.query); res.json(successResponse({ data: result.records, meta: result.meta })); }),
  getClass: asyncHandler(async (req, res) => res.json(successResponse({ data: await academicService.getClass(req.schoolId, req.params.id) }))),
  saveClass: asyncHandler(async (req, res) => res.status(req.params.id ? 200 : 201).json(successResponse({ message: req.params.id ? 'Class updated' : 'Class created', data: await academicService.saveClass(req.schoolId, req.params.id, req.body) }))),
  deleteClass: asyncHandler(async (req, res) => res.json(successResponse({ message: 'Class deleted', data: await academicService.deleteClass(req.schoolId, req.params.id) }))),
  formOptions: asyncHandler(async (req, res) => res.json(successResponse({ data: await academicService.getFormOptions(req.schoolId) })))
};
