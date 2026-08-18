import { apiRequest } from './api';

export const adminService = {
  async getDashboardStats() {
    return await apiRequest('/admin/dashboard');
  },

  async getAuditLogs(params = {}) {
    const query = new URLSearchParams(params).toString();
    const queryString = query ? `?${query}` : '';
    return await apiRequest(`/admin/audit-logs${queryString}`);
  },
};

export default adminService;
