const ProductService = require('../services/productService');
const { ApiResponse } = require('../utils/apiResponse');

class ProductController {
  static async listProducts(req, res, next) {
    try {
      const result = await ProductService.listProducts(req.query);
      return ApiResponse.success(res, result, 'Produtos listados com sucesso.');
    } catch (error) {
      next(error);
    }
  }

  static async getProduct(req, res, next) {
    try {
      const product = await ProductService.getProductBySlugOrId(req.params.identifier);
      return ApiResponse.success(res, { product }, 'Detalhes do produto obtidos com sucesso.');
    } catch (error) {
      next(error);
    }
  }

  static async getCategories(req, res, next) {
    try {
      const categories = await ProductService.getCategories();
      return ApiResponse.success(res, { categories }, 'Categorias obtidas com sucesso.');
    } catch (error) {
      next(error);
    }
  }

  static async createProduct(req, res, next) {
    try {
      const product = await ProductService.createProduct(req.body);
      return ApiResponse.success(res, { product }, 'Produto criado com sucesso!', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const product = await ProductService.updateProduct(req.params.id, req.body);
      return ApiResponse.success(res, { product }, 'Produto atualizado com sucesso!');
    } catch (error) {
      next(error);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      const result = await ProductService.deleteProduct(req.params.id);
      return ApiResponse.success(res, result, 'Produto removido com sucesso!');
    } catch (error) {
      next(error);
    }
  }

  static async createCategory(req, res, next) {
    try {
      const category = await ProductService.createCategory(req.body);
      return ApiResponse.success(res, { category }, 'Categoria criada com sucesso!', 201);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ProductController;
