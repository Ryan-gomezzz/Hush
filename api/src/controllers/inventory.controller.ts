import { Request, Response } from 'express';
import { InventoryService } from '../services/inventory.service';

export class InventoryController {
  private inventoryService = new InventoryService();

  async getInventory(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const inventory = await this.inventoryService.getInventory(productId);

      if (!inventory) {
        res.status(404).json({ error: 'Inventory not found' });
        return;
      }

      res.json(inventory);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch inventory' });
    }
  }

  async updateInventory(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const { qty } = req.body;

      if (typeof qty !== 'number' || qty < 0) {
        res.status(400).json({ error: 'Invalid quantity' });
        return;
      }

      const inventory = await this.inventoryService.updateInventory(productId, qty);
      res.json(inventory);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update inventory' });
    }
  }

  async bulkUpdate(req: Request, res: Response) {
    try {
      const { updates } = req.body;

      if (!Array.isArray(updates)) {
        res.status(400).json({ error: 'Updates must be an array' });
        return;
      }

      const results = await this.inventoryService.bulkUpdateInventory(updates);
      res.json({ results });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to bulk update inventory' });
    }
  }
}

