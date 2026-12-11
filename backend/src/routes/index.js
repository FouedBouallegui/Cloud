import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import resourceRoutes from './resourceRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import academicRoutes from './academicRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import learningRoutes from './learningRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/', academicRoutes);
router.use('/', notificationRoutes);
router.use('/', learningRoutes);
router.use('/', resourceRoutes);

export default router;
