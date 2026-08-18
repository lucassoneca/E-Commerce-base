const { ApiResponse } = require('../utils/apiResponse');

/**
 * Middleware para restringir o acesso exclusivamente a Administradores (role === 'admin')
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return ApiResponse.error(res, 'Autenticação necessária para acessar este recurso.', 401);
  }

  if (req.user.role !== 'admin') {
    return ApiResponse.error(
      res,
      'Acesso proibido. Esta área é restrita apenas a Administradores.',
      403
    );
  }

  next();
}

module.exports = { requireAdmin };
