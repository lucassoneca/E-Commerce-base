const prisma = require('../config/prisma');

class AdminService {
  /**
   * Consolida indicadores-chave (KPIs) para o Dashboard do Administrador
   */
  static async getDashboardStats() {
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      revenueResult,
      recentOrders,
      lowStockProducts,
      recentLogins,
      ordersByStatus,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'customer' } }),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { not: 'CANCELLED' } },
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        take: 6,
        orderBy: { stock: 'asc' },
        include: { category: true },
      }),
      prisma.loginLog.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, role: true } },
        },
      }),
      prisma.order.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { totalAmount: true },
      }),
    ]);

    const totalRevenue = revenueResult._sum.totalAmount || 0;

    return {
      kpis: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers: totalUsers,
        averageTicket: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
      recentOrders: recentOrders.map((ord) => ({
        ...ord,
        shippingAddress: JSON.parse(ord.shippingAddress),
      })),
      lowStockProducts,
      recentLogins,
      ordersByStatus,
    };
  }
}

module.exports = AdminService;
