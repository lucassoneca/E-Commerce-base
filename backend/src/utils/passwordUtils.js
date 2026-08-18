const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

/**
 * Criptografa uma senha usando bcrypt com 12 salt rounds
 */
async function hashPassword(plainPassword) {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(plainPassword, salt);
}

/**
 * Compara a senha em texto puro com o hash criptografado
 */
async function comparePassword(plainPassword, hashedPassword) {
  if (!plainPassword || !hashedPassword) return false;
  return bcrypt.compare(plainPassword, hashedPassword);
}

module.exports = { hashPassword, comparePassword };
