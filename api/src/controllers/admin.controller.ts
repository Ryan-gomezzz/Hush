import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';

export class AdminController {
  private analyticsService = new AnalyticsService();

  async getMetrics(req: Request, res: Response) {
    try {
      const startDate = (req.query.startDate as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const endDate = (req.query.endDate as string) || new Date().toISOString().split('T')[0];

      const [dailyMetrics, topProducts, conversionRate, couponUsage] = await Promise.all([
        this.analyticsService.getDailyMetrics(startDate, endDate),
        this.analyticsService.getTopProducts(10, startDate, endDate),
        this.analyticsService.getConversionRate(startDate, endDate),
        this.analyticsService.getCouponUsage(startDate, endDate),
      ]);

      res.json({
        dailyMetrics,
        topProducts,
        conversionRate,
        couponUsage,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch admin metrics' });
    }
  }
}

