const OrderService = require('../services/orderService');
const { ApiResponse } = require('../utils/apiResponse');

class OrderController {
  static async createOrder(req, res, next) {
    try {
      const order = await OrderService.createOrder(req.user.id, req.body);
      return ApiResponse.success(
        res,
        { order },
        'Pedido realizado e processado com sucesso!',
        201
      );
    } catch (error) {
      next(error);
    }
  }

  static async getMyOrders(req, res, next) {
    try {
      const result = await OrderService.getUserOrders(req.user.id, req.query);
      return ApiResponse.success(res, result, 'Histórico de pedidos obtido com sucesso.');
    } catch (error) {
      next(error);
    }
  }

  static async getOrderById(req, res, next) {
    try {
      const order = await OrderService.getOrderById(req.params.id, req.user);
      return ApiResponse.success(res, { order }, 'Detalhes do pedido obtidos com sucesso.');
    } catch (error) {
      next(error);
    }
  }

  static async getAllOrders(req, res, next) {
    try {
      const result = await OrderService.getAllOrders(req.query);
      return ApiResponse.success(res, result, 'Listagem de pedidos administrativos obtida.');
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const order = await OrderService.updateOrderStatus(req.params.id, req.body.status);
      return ApiResponse.success(res, { order }, 'Status do pedido atualizado com sucesso!');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = OrderController;
