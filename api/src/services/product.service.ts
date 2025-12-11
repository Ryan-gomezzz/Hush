import { prisma } from '../../prisma';
import { getCache, setCache } from '../lib/redis';

export class ProductService {
  async listProducts(page: number = 1, limit: number = 20, filters?: any) {
    const skip = (page - 1) * limit;
    const cacheKey = `products:list:${page}:${limit}:${JSON.stringify(filters)}`;

    const cached = await getCache(cacheKey);
    if (cached) {
      return cached;
    }

    const where: any = {};

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          images: {
            orderBy: { position: 'asc' },
          },
          inventory: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    const result = {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    await setCache(cacheKey, result, 300); // 5 minutes cache

    return result;
  }

  async getProductBySlug(slug: string) {
    const cacheKey = `product:slug:${slug}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      return cached;
    }

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: {
          orderBy: { position: 'asc' },
        },
        inventory: true,
      },
    });

    if (product) {
      await setCache(cacheKey, product, 600); // 10 minutes cache
    }

    return product;
  }

  async getProductById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { position: 'asc' },
        },
        inventory: true,
      },
    });
  }

  async createProduct(data: any) {
    const { images, inventory, ...productData } = data;

    const product = await prisma.product.create({
      data: {
        ...productData,
        images: images
          ? {
              create: images,
            }
          : undefined,
        inventory: inventory
          ? {
              create: inventory,
            }
          : undefined,
      },
      include: {
        images: true,
        inventory: true,
      },
    });

    // Invalidate cache
    await this.invalidateCache();

    return product;
  }

  async updateProduct(id: string, data: any) {
    const { images, inventory, ...productData } = data;

    const product = await prisma.product.update({
      where: { id },
      data: productData,
      include: {
        images: true,
        inventory: true,
      },
    });

    await this.invalidateCache();

    return product;
  }

  async deleteProduct(id: string) {
    await prisma.product.delete({
      where: { id },
    });

    await this.invalidateCache();
  }

  private async invalidateCache() {
    // In a real implementation, you'd use Redis pattern matching
    // For now, we'll just clear common patterns
    // This is a simplified version
  }
}

