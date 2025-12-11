import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const inventoryController = new InventoryController();

router.get('/:productId', authenticateToken, requireAdmin, inventoryController.getInventory.bind(inventoryController));
router.put('/:productId', authenticateToken, requireAdmin, inventoryController.updateInventory.bind(inventoryController));
router.post('/bulk-update', authenticateToken, requireAdmin, inventoryController.bulkUpdate.bind(inventoryController));

export default router;

