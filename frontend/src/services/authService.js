import { apiRequest } from './api';

export const authService = {
  async register(name, email, password) {
    return await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });
  },

  async login(email, password) {
    return await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  },

  async googleLogin(credential) {
    return await apiRequest('/auth/google', {
      method: 'POST',
      body: { credential },
    });
  },

  async getProfile() {
    return await apiRequest('/auth/me');
  },
};

export default authService;
