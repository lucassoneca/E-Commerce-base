import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getPagination } from '../common/pagination';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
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
      this.prisma.user.count({ where: { role: 'customer' } }),
      this.prisma.product.count(),
      this.prisma.order.count(),
      this.prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { not: 'CANCELLED' } },
      }),
      this.prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.product.findMany({
        where: { stock: { lte: 5 } },
        take: 6,
        orderBy: { stock: 'asc' },
        include: { category: true },
      }),
      this.prisma.loginLog.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, role: true } },
        },
      }),
      this.prisma.order.groupBy({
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
        trackingHistory: ord.trackingHistory ? JSON.parse(ord.trackingHistory) : [],
      })),
      lowStockProducts,
      recentLogins,
      ordersByStatus,
    };
  }

  async getAuditLogs(rawPage = 1, rawLimit = 20, status?: string, method?: string, search?: string) {
    const { page, limit, skip } = getPagination(rawPage, rawLimit, 20);
    const where: any = {};

    if (status) where.status = status;
    if (method) where.method = method;
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { ipAddress: { contains: search } },
      ];
    }

    const [logs, total] = await Promise.all([
      this.prisma.loginLog.findMany({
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
      this.prisma.loginLog.count({ where }),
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
