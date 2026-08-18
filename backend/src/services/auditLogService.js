const prisma = require('../config/prisma');
const logger = require('../utils/logger');

/**
 * Serviço responsável por registrar e consultar logs de auditoria e sessões
 */
class AuditLogService {
  /**
   * Registra uma tentativa de login (sucesso ou falha)
   */
  static async recordLogin({ userId = null, email, req, method = 'credentials', status = 'success' }) {
    try {
      const ipAddress =
        req.headers['x-forwarded-for']?.split(',')[0] ||
        req.socket?.remoteAddress ||
        req.ip ||
        '127.0.0.1';

      const userAgent = req.headers['user-agent'] || 'Desconhecido';

      return await prisma.loginLog.create({
        data: {
          userId,
          email,
          ipAddress,
          userAgent,
          method,
          status,
        },
      });
    } catch (error) {
      logger.error('Erro ao registrar log de auditoria:', error);
      // Não interrompe o fluxo de login em caso de falha de log
      return null;
    }
  }

  /**
   * Busca histórico de logs de login para o painel de auditoria (Admin)
   */
  static async getAuditLogs({ page = 1, limit = 20, status, method, search }) {
    const skip = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;
    if (method) where.method = method;
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { ipAddress: { contains: search } },
      ];
    }

    const [logs, total] = await Promise.all([
      prisma.loginLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true, avatarUrl: true },
          },
        },
      }),
      prisma.loginLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = AuditLogService;
