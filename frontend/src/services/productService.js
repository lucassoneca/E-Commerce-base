import { apiRequest } from './api';

export const productService = {
  async getProducts(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value);
      }
    });
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return await apiRequest(`/products${queryString}`);
  },

  async getProduct(identifier) {
    return await apiRequest(`/products/${identifier}`);
  },

  async getCategories() {
    return await apiRequest('/products/categories');
  },

  // Operações Administrativas
  async createProduct(productData) {
    return await apiRequest('/products', {
      method: 'POST',
      body: productData,
    });
  },

  async updateProduct(id, productData) {
    return await apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: productData,
    });
  },

  async deleteProduct(id) {
    return await apiRequest(`/products/${id}`, {
      method: 'DELETE',
    });
  },

  async createCategory(categoryData) {
    return await apiRequest('/products/categories', {
      method: 'POST',
      body: categoryData,
    });
  },
};

export default productService;
