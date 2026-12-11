import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { notificationControllers as c } from '../controllers/notificationController.js';

const router = Router();
router.use(authenticate);
router.get('/notifications', c.list);
router.get('/notifications/unread-count', c.unreadCount);
router.patch('/notifications/read-all', c.readAll);
router.patch('/notifications/:id/read', c.read);

export default router;
