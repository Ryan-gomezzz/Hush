import { Router } from 'express';
import { CouponController } from '../controllers/coupon.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const couponController = new CouponController();

router.post('/validate', couponController.validateCoupon.bind(couponController));
router.get('/', authenticateToken, requireAdmin, couponController.listCoupons.bind(couponController));
router.post('/', authenticateToken, requireAdmin, couponController.createCoupon.bind(couponController));
router.put('/:id', authenticateToken, requireAdmin, couponController.updateCoupon.bind(couponController));
router.delete('/:id', authenticateToken, requireAdmin, couponController.deleteCoupon.bind(couponController));

export default router;

