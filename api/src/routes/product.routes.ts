import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const productController = new ProductController();

router.get('/', productController.listProducts.bind(productController));
router.get('/:slug', productController.getProduct.bind(productController));
router.post('/', authenticateToken, requireAdmin, productController.createProduct.bind(productController));
router.put('/:id', authenticateToken, requireAdmin, productController.updateProduct.bind(productController));
router.delete('/:id', authenticateToken, requireAdmin, productController.deleteProduct.bind(productController));

export default router;

