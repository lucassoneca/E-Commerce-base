const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/**
 * Limitador Global para todos os endpoints da API (/api/*)
 * Previne ataques de negação de serviço e sobrecarga de requisições
 */
const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true, // Retorna RateLimit-* headers no padrão IETF
  legacyHeaders: false, // Desabilita X-RateLimit-* legados
  statusCode: 429,
  message: {
    success: false,
    message: 'Muitas requisições originadas deste IP. Por favor, tente novamente em alguns minutos.',
    retryAfterMinutes: Math.ceil(env.RATE_LIMIT_WINDOW_MS / 60000),
    timestamp: new Date().toISOString(),
  },
});

/**
 * Limitador Estrito para autenticação e operações sensíveis (/api/auth/*, /api/orders)
 * Previne ataques de força bruta, credential stuffing e injeção de spam
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: env.AUTH_RATE_LIMIT_MAX, // 15 tentativas
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: {
    success: false,
    message: 'Limite de tentativas de autenticação/ação excedido para este IP. Aguarde 15 minutos antes de tentar novamente.',
    retryAfterMinutes: 15,
    timestamp: new Date().toISOString(),
  },
});

module.exports = { globalLimiter, authLimiter };
