import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { createProductSchema, updateProductSchema } from '../lib/validation';
import { publishEvent } from '../lib/analytics';

export class ProductController {
  private productService = new ProductService();

  async listProducts(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const filters = {
        search: req.query.search as string,
      };

      const result = await this.productService.listProducts(page, limit, filters);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch products' });
    }
  }

  async getProduct(req: Request, res: Response) {
    try {
      const { slug } = req.params;
      const product = await this.productService.getProductBySlug(slug);

      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      // Track product view
      await publishEvent('product_view', {
        productId: product.id,
        productName: product.name,
        slug: product.slug,
      });

      res.json(product);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch product' });
    }
  }

  async createProduct(req: Request, res: Response) {
    try {
      const validated = createProductSchema.parse(req.body);
      const product = await this.productService.createProduct(validated);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create product' });
    }
  }

  async updateProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const validated = updateProductSchema.parse(req.body);
      const product = await this.productService.updateProduct(id, validated);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update product' });
    }
  }

  async deleteProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.productService.deleteProduct(id);
      res.json({ message: 'Product deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete product' });
    }
  }
}

