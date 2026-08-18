const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Gera um token JWT assinado para o usuário
 */
function generateToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

/**
 * Valida e decodifica um token JWT
 */
function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

module.exports = { generateToken, verifyToken };
