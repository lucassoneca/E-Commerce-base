const express = require('express');
const OrderController = require('../controllers/orderController');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireAdmin } = require('../middlewares/adminMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');
const { validate, orderSchema, orderStatusSchema } = require('../middlewares/validatorMiddleware');

const router = express.Router();

// Todas as rotas de pedidos exigem autenticação obrigatória via token JWT
router.use(authenticate);

// Rotas do cliente autenticado
router.post('/', authLimiter, validate(orderSchema), OrderController.createOrder);
router.get('/my-orders', OrderController.getMyOrders);
router.get('/:id', OrderController.getOrderById);

// Rotas de administração de pedidos
router.get('/admin/all', requireAdmin, OrderController.getAllOrders);
router.patch('/admin/:id/status', requireAdmin, validate(orderStatusSchema), OrderController.updateStatus);

module.exports = router;
