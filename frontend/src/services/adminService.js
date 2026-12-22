import { apiRequest, toQuery } from './api';

export const adminService = {
  async getDashboardStats() {
    return await apiRequest('/admin/dashboard');
  },

  async getAuditLogs(params = {}) {
    return await apiRequest(`/admin/audit-logs${toQuery(params)}`);
  },
};

export default adminService;
