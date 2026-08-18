const { verifyToken } = require('../utils/jwtUtils');
const { ApiResponse } = require('../utils/apiResponse');
const prisma = require('../config/prisma');

/**
 * Middleware para validar o Token JWT em requisições autenticadas
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.error(res, 'Acesso não autorizado. Token JWT não fornecido.', 401);
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return ApiResponse.error(res, 'Sua sessão expirou. Por favor, faça login novamente.', 401);
      }
      return ApiResponse.error(res, 'Token inválido ou adulterado.', 401);
    }

    // Busca usuário no banco para garantir que ainda existe e não foi excluído
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    if (!user) {
      return ApiResponse.error(res, 'Usuário associado ao token não encontrado.', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Middleware opcional: se houver token, decodifica o usuário, mas se não houver, segue adiante
 */
async function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true, role: true },
    });
    req.user = user || null;
  } catch (err) {
    req.user = null;
  }
  next();
}

module.exports = { authenticate, optionalAuthenticate };
