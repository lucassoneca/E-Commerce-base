const { PrismaClient } = require('@prisma/client');

// Instância única do Prisma Client para reutilização do pool de conexões
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

module.exports = prisma;
