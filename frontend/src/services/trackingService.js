import { apiRequest } from './api';

export const trackingService = {
  /**
   * Consulta pública de rastreamento por código (ex: NX98234177BR) ou número do pedido (ex: ORD-982341)
   */
  async getTracking(codeOrNumber) {
    return await apiRequest(`/tracking/${encodeURIComponent(codeOrNumber)}`);
  },

  /**
   * [Admin] Atualiza transportadora, código e status do envio
   */
  async updateTracking(orderId, trackingData) {
    return await apiRequest(`/tracking/orders/${orderId}`, {
      method: 'PUT',
      body: trackingData,
    });
  },

  /**
   * [Admin] Adiciona uma nova movimentação física na linha do tempo
   */
  async addTrackingEvent(orderId, eventData) {
    return await apiRequest(`/tracking/orders/${orderId}/events`, {
      method: 'POST',
      body: eventData,
    });
  },
};

export default trackingService;
