import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const adminController = new AdminController();

router.get('/metrics', authenticateToken, requireAdmin, adminController.getMetrics.bind(adminController));

export default router;

