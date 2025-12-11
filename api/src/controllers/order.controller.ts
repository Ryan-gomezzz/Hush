import { Request, Response } from 'express';
import { OrderService } from '../services/order.service';
import { checkoutSchema } from '../lib/validation';
import { AuthRequest } from '../lib/middleware';

export class OrderController {
  private orderService = new OrderService();

  async createOrder(req: AuthRequest, res: Response) {
    try {
      const validated = checkoutSchema.parse(req.body);
      const order = await this.orderService.createOrder({
        userId: req.user?.userId,
        ...validated,
      });
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create order' });
    }
  }

  async getOrder(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const order = await this.orderService.getOrder(id, req.user?.userId);

      if (!order) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      res.json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch order' });
    }
  }

  async listOrders(req: AuthRequest, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const userId = req.user?.role === 'ADMIN' ? undefined : req.user?.userId;

      const result = await this.orderService.listOrders(userId, page, limit);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch orders' });
    }
  }

  async fulfillOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const order = await this.orderService.fulfillOrder(id);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to fulfill order' });
    }
  }

  async cancelOrder(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const order = await this.orderService.cancelOrder(id);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to cancel order' });
    }
  }
}

