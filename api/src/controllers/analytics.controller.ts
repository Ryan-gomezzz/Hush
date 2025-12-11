import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { publishEvent } from '../lib/analytics';
import { analyticsEventSchema } from '../lib/validation';
import { AuthRequest } from '../lib/middleware';

export class AnalyticsController {
  private analyticsService = new AnalyticsService();

  async trackEvent(req: AuthRequest, res: Response) {
    try {
      const validated = analyticsEventSchema.parse(req.body);

      // Add user ID from auth if available
      if (req.user && !validated.userId) {
        validated.payload.userId = req.user.userId;
      }

      await publishEvent(validated.eventType, validated.payload);

      res.json({ message: 'Event tracked successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to track event' });
    }
  }

  async getDailyMetrics(req: Request, res: Response) {
    try {
      const startDate = (req.query.startDate as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const endDate = (req.query.endDate as string) || new Date().toISOString().split('T')[0];

      const metrics = await this.analyticsService.getDailyMetrics(startDate, endDate);
      res.json({ metrics });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch metrics' });
    }
  }

  async getTopProducts(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const products = await this.analyticsService.getTopProducts(limit, startDate, endDate);
      res.json({ products });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch top products' });
    }
  }

  async getConversionRate(req: Request, res: Response) {
    try {
      const startDate = (req.query.startDate as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const endDate = (req.query.endDate as string) || new Date().toISOString().split('T')[0];

      const conversion = await this.analyticsService.getConversionRate(startDate, endDate);
      res.json({ conversion });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch conversion rate' });
    }
  }

  async getCouponUsage(req: Request, res: Response) {
    try {
      const startDate = (req.query.startDate as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const endDate = (req.query.endDate as string) || new Date().toISOString().split('T')[0];

      const usage = await this.analyticsService.getCouponUsage(startDate, endDate);
      res.json({ usage });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch coupon usage' });
    }
  }
}

