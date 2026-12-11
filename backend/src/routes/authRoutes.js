import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';
import { loginSchema, registerSchoolSchema, validate } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  loginController,
  meController,
  registerSchoolController,
  refreshController,
  registerUserController
} from '../controllers/authController.js';

const router = Router();

router.post('/login', validate(loginSchema), asyncHandler(loginController));
router.post('/signup', validate(registerSchoolSchema), asyncHandler(registerSchoolController));
router.post('/refresh', asyncHandler(refreshController));
router.get('/me', authenticate, asyncHandler(meController));
router.post(
  '/users',
  authenticate,
  authorize('SuperAdmin', 'School Admin'),
  asyncHandler(registerUserController)
);

export default router;
