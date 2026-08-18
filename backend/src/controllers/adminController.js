const AdminService = require('../services/adminService');
const AuditLogService = require('../services/auditLogService');
const { ApiResponse } = require('../utils/apiResponse');

class AdminController {
  static async getDashboardStats(req, res, next) {
    try {
      const stats = await AdminService.getDashboardStats();
      return ApiResponse.success(res, stats, 'Métricas do painel obtidas com sucesso.');
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req, res, next) {
    try {
      const logs = await AuditLogService.getAuditLogs(req.query);
      return ApiResponse.success(res, logs, 'Logs de auditoria e sessões obtidos com sucesso.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminController;
