const AuthService = require('../services/authService');
const { ApiResponse } = require('../utils/apiResponse');

class AuthController {
  static async register(req, res, next) {
    try {
      const { user, token } = await AuthService.register(req.body, req);
      return ApiResponse.success(
        res,
        { user, token },
        'Cadastro realizado com sucesso!',
        201
      );
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { user, token } = await AuthService.login(req.body, req);
      return ApiResponse.success(res, { user, token }, 'Login efetuado com sucesso!');
    } catch (error) {
      next(error);
    }
  }

  static async googleLogin(req, res, next) {
    try {
      const { user, token } = await AuthService.googleLogin(req.body, req);
      return ApiResponse.success(
        res,
        { user, token },
        'Autenticação com o Google realizada com sucesso!'
      );
    } catch (error) {
      next(error);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const user = await AuthService.getProfile(req.user.id);
      return ApiResponse.success(res, { user }, 'Perfil obtido com sucesso.');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
