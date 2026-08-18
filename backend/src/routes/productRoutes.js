const express = require('express');
const ProductController = require('../controllers/productController');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireAdmin } = require('../middlewares/adminMiddleware');
const { validate, productSchema } = require('../middlewares/validatorMiddleware');

const router = express.Router();

// Rotas públicas (abertas a qualquer visitante sem necessidade de login)
router.get('/', ProductController.listProducts);
router.get('/categories', ProductController.getCategories);
router.get('/:identifier', ProductController.getProduct);

// Rotas protegidas (exclusivas para Administradores)
router.post(
  '/',
  authenticate,
  requireAdmin,
  validate(productSchema),
  ProductController.createProduct
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  ProductController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  ProductController.deleteProduct
);

router.post(
  '/categories',
  authenticate,
  requireAdmin,
  ProductController.createCategory
);

module.exports = router;
