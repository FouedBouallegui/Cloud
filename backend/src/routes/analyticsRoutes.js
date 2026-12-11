import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { overviewController, risksController, roleDashboardController } from '../controllers/analyticsController.js';

const router = Router();
router.use(authenticate);
router.get('/dashboard', authorize('School Admin', 'Director', 'Teacher', 'Accountant', 'Parent', 'Student'), asyncHandler(roleDashboardController));
router.use(authorize('SuperAdmin', 'School Admin', 'Director'));
router.get('/overview', asyncHandler(overviewController));
router.get('/risks', asyncHandler(risksController));

export default router;
