import { Request, Response } from 'express';
import { CouponService } from '../services/coupon.service';
import { createCouponSchema, validateCouponSchema } from '../lib/validation';

export class CouponController {
  private couponService = new CouponService();

  async validateCoupon(req: Request, res: Response) {
    try {
      const validated = validateCouponSchema.parse(req.body);
      const result = await this.couponService.validateCoupon(validated.code, validated.cartTotal);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to validate coupon' });
    }
  }

  async createCoupon(req: Request, res: Response) {
    try {
      const validated = createCouponSchema.parse(req.body);
      const coupon = await this.couponService.createCoupon(validated);
      res.status(201).json(coupon);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create coupon' });
    }
  }

  async listCoupons(req: Request, res: Response) {
    try {
      const coupons = await this.couponService.listCoupons();
      res.json({ coupons });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch coupons' });
    }
  }

  async updateCoupon(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validated = createCouponSchema.partial().parse(req.body);
      const coupon = await this.couponService.updateCoupon(id, validated);
      res.json(coupon);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update coupon' });
    }
  }

  async deleteCoupon(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.couponService.deleteCoupon(id);
      res.json({ message: 'Coupon deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete coupon' });
    }
  }
}

