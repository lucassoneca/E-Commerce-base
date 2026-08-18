const express = require('express');
const AdminController = require('../controllers/adminController');
const { authenticate } = require('../middlewares/authMiddleware');
const { requireAdmin } = require('../middlewares/adminMiddleware');

const router = express.Router();

// Todas as rotas administrativas são estritamente restritas
router.use(authenticate);
router.use(requireAdmin);

router.get('/dashboard', AdminController.getDashboardStats);
router.get('/audit-logs', AdminController.getAuditLogs);

module.exports = router;
