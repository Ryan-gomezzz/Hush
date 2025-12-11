import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const orderController = new OrderController();

router.post('/', authenticateToken, orderController.createOrder.bind(orderController));
router.get('/', authenticateToken, orderController.listOrders.bind(orderController));
router.get('/:id', authenticateToken, orderController.getOrder.bind(orderController));
router.post('/:id/fulfill', authenticateToken, requireAdmin, orderController.fulfillOrder.bind(orderController));
router.post('/:id/cancel', authenticateToken, orderController.cancelOrder.bind(orderController));

export default router;

