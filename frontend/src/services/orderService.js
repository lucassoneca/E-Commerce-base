import { apiRequest } from './api';

export const orderService = {
  /**
   * Cria um pedido seguro com validação no backend e token JWT
   */
  async createOrder(orderData) {
    return await apiRequest('/orders', {
      method: 'POST',
      body: orderData,
    });
  },

  async getMyOrders(params = {}) {
    const query = new URLSearchParams(params).toString();
    const queryString = query ? `?${query}` : '';
    return await apiRequest(`/orders/my-orders${queryString}`);
  },

  async getOrderById(id) {
    return await apiRequest(`/orders/${id}`);
  },

  // Métodos Administrativos
  async getAllOrders(params = {}) {
    const query = new URLSearchParams(params).toString();
    const queryString = query ? `?${query}` : '';
    return await apiRequest(`/orders/admin/all${queryString}`);
  },

  async updateOrderStatus(id, status) {
    return await apiRequest(`/orders/admin/${id}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
};

export default orderService;
