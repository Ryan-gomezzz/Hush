import { prisma } from '../../prisma';
import { InventoryService } from './inventory.service';
import { CouponService } from './coupon.service';
import { publishEvent } from '../lib/analytics';

export class OrderService {
  private inventoryService = new InventoryService();
  private couponService = new CouponService();

  async createOrder(data: {
    userId?: string;
    items: Array<{ productId: string; qty: number }>;
    shipping_name: string;
    shipping_address: any;
    couponCode?: string;
  }) {
    // Reserve inventory for all items
    const reservations: Array<{ productId: string; qty: number; success: boolean }> = [];

    for (const item of data.items) {
      const success = await this.inventoryService.reserveInventory(item.productId, item.qty);
      reservations.push({ ...item, success });

      if (!success) {
        // Release all previous reservations
        for (const res of reservations) {
          if (res.success) {
            await this.inventoryService.releaseInventory(res.productId, res.qty);
          }
        }
        throw new Error(`Insufficient inventory for product ${item.productId}`);
      }
    }

    try {
      // Fetch products to calculate totals
      const products = await Promise.all(
        data.items.map((item) =>
          prisma.product.findUnique({
            where: { id: item.productId },
            include: { inventory: true },
          })
        )
      );

      // Calculate subtotal
      let subtotal = 0;
      const orderItems = [];

      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        const item = data.items[i];

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        const itemTotal = product.price_cents * item.qty;
        subtotal += itemTotal;

        orderItems.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unit_price_cents: product.price_cents,
          qty: item.qty,
        });
      }

      // Apply coupon if provided
      let discountAmount = 0;
      let couponId: string | undefined;

      if (data.couponCode) {
        const couponValidation = await this.couponService.validateCoupon(data.couponCode, subtotal);
        if (couponValidation.valid && couponValidation.coupon) {
          discountAmount = couponValidation.coupon.discountAmount;
          couponId = couponValidation.coupon.id;
          await this.couponService.applyCoupon(couponId);
        }
      }

      const total = subtotal - discountAmount;

      // Create order
      const order = await prisma.order.create({
        data: {
          userId: data.userId,
          status: 'PENDING',
          total_cents: total,
          currency: 'INR',
          shipping_name: data.shipping_name,
          shipping_address: data.shipping_address,
          couponId,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
          coupon: true,
        },
      });

      // Commit inventory reservations
      for (const item of data.items) {
        await this.inventoryService.commitReservation(item.productId, item.qty);
      }

      // Publish analytics event
      await publishEvent('order_completed', {
        orderId: order.id,
        userId: data.userId,
        total_cents: total,
        itemCount: data.items.length,
      });

      return order;
    } catch (error) {
      // Release all reservations on error
      for (const res of reservations) {
        if (res.success) {
          await this.inventoryService.releaseInventory(res.productId, res.qty);
        }
      }
      throw error;
    }
  }

  async getOrder(id: string, userId?: string) {
    const where: any = { id };
    if (userId) {
      where.userId = userId;
    }

    return prisma.order.findFirst({
      where,
      include: {
        items: true,
        coupon: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });
  }

  async listOrders(userId?: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (userId) {
      where.userId = userId;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          items: true,
          coupon: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async fulfillOrder(id: string) {
    return prisma.order.update({
      where: { id },
      data: {
        status: 'FULFILLED',
      },
      include: {
        items: true,
      },
    });
  }

  async cancelOrder(id: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Release inventory if order was pending
    if (order.status === 'PENDING') {
      for (const item of order.items) {
        await this.inventoryService.releaseInventory(item.productId, item.qty);
      }
    }

    return prisma.order.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
    });
  }
}

