import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';
import * as service from '../services/learningService.js';

export const learningControllers = {
  listHomework: asyncHandler(async (req, res) => res.json(successResponse({ data: (await service.listHomework(req.user, req.query)).records }))),
  getHomework: asyncHandler(async (req, res) => res.json(successResponse({ data: await service.getHomework(req.user, req.params.id) }))),
  saveHomework: asyncHandler(async (req, res) => res.status(req.params.id ? 200 : 201).json(successResponse({ data: await service.saveHomework(req.user, req.params.id, req.body), message: 'Homework saved' }))),
  deleteHomework: asyncHandler(async (req, res) => res.json(successResponse({ data: await service.removeHomework(req.user, req.params.id), message: 'Homework deleted' }))),
  submitHomework: asyncHandler(async (req, res) => res.json(successResponse({ data: await service.submitHomework(req.user, req.params.id, req.body), message: 'Submission saved' }))),
  listEvaluations: asyncHandler(async (req, res) => res.json(successResponse({ data: (await service.listEvaluations(req.user, req.query)).records }))),
  saveEvaluation: asyncHandler(async (req, res) => res.status(req.params.id ? 200 : 201).json(successResponse({ data: await service.saveEvaluation(req.user, req.params.id, req.body), message: 'Evaluation saved' }))),
  deleteEvaluation: asyncHandler(async (req, res) => res.json(successResponse({ data: await service.removeEvaluation(req.user, req.params.id), message: 'Evaluation deleted' }))),
  saveGrades: asyncHandler(async (req, res) => res.json(successResponse({ data: await service.saveEvaluationGrades(req.user, req.params.id, req.body.grades || []), message: 'Grades saved' }))),
  listEvents: asyncHandler(async (req, res) => res.json(successResponse({ data: (await service.listEvents(req.user, req.query)).records }))),
  saveEvent: asyncHandler(async (req, res) => res.status(req.params.id ? 200 : 201).json(successResponse({ data: await service.saveEvent(req.user, req.params.id, req.body), message: 'Event saved' }))),
  deleteEvent: asyncHandler(async (req, res) => res.json(successResponse({ data: await service.removeEvent(req.user, req.params.id), message: 'Event deleted' })))
};
