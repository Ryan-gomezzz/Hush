import { prisma } from '../../prisma';

export class InventoryService {
  async getInventory(productId: string) {
    return prisma.inventory.findUnique({
      where: { productId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
          },
        },
      },
    });
  }

  async updateInventory(productId: string, qty: number) {
    return prisma.inventory.upsert({
      where: { productId },
      update: { qty },
      create: {
        productId,
        qty,
        reserved: 0,
      },
    });
  }

  async bulkUpdateInventory(updates: Array<{ productId: string; qty: number }>) {
    const results = await Promise.all(
      updates.map(({ productId, qty }) => this.updateInventory(productId, qty))
    );

    return results;
  }

  async reserveInventory(productId: string, qty: number): Promise<boolean> {
    const inventory = await prisma.inventory.findUnique({
      where: { productId },
    });

    if (!inventory) {
      throw new Error('Product inventory not found');
    }

    const available = inventory.qty - inventory.reserved;

    if (available < qty) {
      return false;
    }

    await prisma.inventory.update({
      where: { productId },
      data: {
        reserved: {
          increment: qty,
        },
      },
    });

    return true;
  }

  async releaseInventory(productId: string, qty: number) {
    await prisma.inventory.update({
      where: { productId },
      data: {
        reserved: {
          decrement: qty,
        },
      },
    });
  }

  async commitReservation(productId: string, qty: number) {
    await prisma.inventory.update({
      where: { productId },
      data: {
        qty: {
          decrement: qty,
        },
        reserved: {
          decrement: qty,
        },
      },
    });
  }
}

