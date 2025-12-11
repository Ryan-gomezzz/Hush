import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const analyticsController = new AnalyticsController();

router.post('/events', analyticsController.trackEvent.bind(analyticsController));
router.get('/metrics', authenticateToken, requireAdmin, analyticsController.getDailyMetrics.bind(analyticsController));
router.get('/top-products', authenticateToken, requireAdmin, analyticsController.getTopProducts.bind(analyticsController));
router.get('/conversion', authenticateToken, requireAdmin, analyticsController.getConversionRate.bind(analyticsController));
router.get('/coupon-usage', authenticateToken, requireAdmin, analyticsController.getCouponUsage.bind(analyticsController));

export default router;

