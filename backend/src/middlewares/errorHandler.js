const { ApiResponse, AppError } = require('../utils/apiResponse');
const logger = require('../utils/logger');

/**
 * Middleware Centralizado de Tratamento de Erros da Aplicação
 */
function errorHandler(err, req, res, next) {
  logger.error('Erro interceptado no pipeline:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // 1. Erro operacional customizado (AppError)
  if (err instanceof AppError) {
    return ApiResponse.error(res, err.message, err.statusCode, err.errors);
  }

  // 2. Erros de integridade do Prisma ORM
  if (err.code === 'P2002') {
    // Unique constraint violation
    const target = err.meta?.target ? ` (${err.meta.target})` : '';
    return ApiResponse.error(res, `Já existe um registro com estes dados únicos${target}.`, 409);
  }

  if (err.code === 'P2025') {
    // Record not found
    return ApiResponse.error(res, 'Registro solicitado não foi encontrado no banco de dados.', 404);
  }

  // 3. Erros de sintaxe JSON no body da requisição
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return ApiResponse.error(res, 'Sintaxe do corpo JSON inválida.', 400);
  }

  // 4. Erro interno genérico
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Ocorreu um erro interno nos nossos servidores.'
      : err.message || 'Erro interno do servidor';

  return ApiResponse.error(res, message, 500);
}

module.exports = errorHandler;
