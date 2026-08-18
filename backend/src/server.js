const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');
const logger = require('./utils/logger');

const PORT = env.PORT;

const server = app.listen(PORT, () => {
  logger.info(`🚀 Servidor Backend iniciado com sucesso na porta ${PORT}`);
  logger.info(`📡 Ambiente: ${env.NODE_ENV}`);
  logger.info(`🔗 API Health Endpoint: http://localhost:${PORT}/api/health`);
  logger.info(`📦 Catálogo de Produtos: http://localhost:${PORT}/api/products`);
});

// Tratamento de encerramento gracioso (Graceful Shutdown)
async function gracefulShutdown(signal) {
  logger.info(`Recebido sinal de encerramento ${signal}. Fechando conexões...`);
  server.close(async () => {
    logger.info('Servidor HTTP encerrado.');
    await prisma.$disconnect();
    logger.info('Conexões com banco de dados finalizadas com segurança.');
    process.exit(0);
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
