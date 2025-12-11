import { prisma } from '../../prisma';
import { DiscountType } from '@prisma/client';

export class CouponService {
  async validateCoupon(code: string, cartTotal: number) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return { valid: false, error: 'Coupon not found' };
    }

    if (!coupon.active) {
      return { valid: false, error: 'Coupon is not active' };
    }

    const now = new Date();

    if (coupon.startsAt && now < coupon.startsAt) {
      return { valid: false, error: 'Coupon has not started yet' };
    }

    if (coupon.endsAt && now > coupon.endsAt) {
      return { valid: false, error: 'Coupon has expired' };
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return { valid: false, error: 'Coupon usage limit reached' };
    }

    let discountAmount = 0;

    if (coupon.discountType === 'PERCENT' && coupon.discountPct) {
      discountAmount = Math.floor((cartTotal * coupon.discountPct) / 100);
    } else if (coupon.discountType === 'FIXED' && coupon.discountCents) {
      discountAmount = coupon.discountCents;
    }

    // Ensure discount doesn't exceed cart total
    discountAmount = Math.min(discountAmount, cartTotal);

    return {
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountAmount,
        description: coupon.description,
      },
    };
  }

  async applyCoupon(couponId: string) {
    await prisma.coupon.update({
      where: { id: couponId },
      data: {
        usageCount: {
          increment: 1,
        },
      },
    });
  }

  async createCoupon(data: any) {
    return prisma.coupon.create({
      data: {
        ...data,
        code: data.code.toUpperCase(),
      },
    });
  }

  async listCoupons() {
    return prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCoupon(id: string, data: any) {
    if (data.code) {
      data.code = data.code.toUpperCase();
    }

    return prisma.coupon.update({
      where: { id },
      data,
    });
  }

  async deleteCoupon(id: string) {
    await prisma.coupon.delete({
      where: { id },
    });
  }
}

