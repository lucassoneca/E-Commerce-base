import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuário autenticado não encontrado.');
    }

    const productIds = dto.items.map((i) => i.productId);
    const dbProducts = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (dbProducts.length !== dto.items.length) {
      throw new BadRequestException('Um ou mais produtos do pedido não existem no catálogo.');
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    const orderItemsData = [];

    for (const item of dto.items) {
      const product = productMap.get(item.productId);

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Estoque insuficiente para "${product.name}". Disponível: ${product.stock} un.`,
        );
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productPrice: product.price,
        productImage: product.imageUrl,
        quantity: item.quantity,
        total: itemTotal,
      });
    }

    const shippingFee = subtotal >= 500 ? 0.0 : 29.9;
    const totalAmount = subtotal + shippingFee;
    const randomSuffix = Math.floor(Math.random() * 900 + 100);
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}${randomSuffix.toString().slice(0, 2)}`;
    const trackingCode = `NX${Date.now().toString().slice(-6)}${randomSuffix}BR`;

    // Evento inicial da linha do tempo de rastreamento
    const initialTrackingHistory = [
      {
        status: 'PEDIDO_REALIZADO',
        title: 'Pedido Recebido e Confirmado',
        location: `${dto.shippingAddress.city} - ${dto.shippingAddress.state}`,
        description: 'Seu pedido foi registrado com sucesso na plataforma NEXUS Store.',
        timestamp: new Date().toISOString(),
      },
      {
        status: 'PAGAMENTO_APROVADO',
        title: 'Pagamento Aprovado',
        location: 'São Paulo - SP',
        description: `Pagamento via ${dto.paymentMethod} processado e confirmado com segurança.`,
        timestamp: new Date().toISOString(),
      },
      {
        status: 'EM_SEPARACAO',
        title: 'Em Separação e Embalagem',
        location: 'Centro de Distribuição NEXUS',
        description: 'Sua compra está sendo separada e embalada com nota fiscal eletrônica.',
        timestamp: new Date().toISOString(),
      },
    ];

    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          totalAmount,
          subtotal,
          shippingFee,
          discount: 0,
          status: 'PAID',
          paymentMethod: dto.paymentMethod,
          paymentStatus: 'COMPLETED',
          customerName: user.name,
          customerEmail: user.email,
          customerPhone: dto.customerPhone || null,
          shippingAddress: JSON.stringify(dto.shippingAddress),
          trackingCode,
          carrier: 'Correios Sedex Expresso',
          shippingStatus: 'PREPARING',
          estimatedDelivery: 'Em até 3 dias úteis',
          trackingHistory: JSON.stringify(initialTrackingHistory),
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });

      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      return newOrder;
    });

    return {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
      trackingHistory: order.trackingHistory ? JSON.parse(order.trackingHistory) : [],
    };
  }

  async findMyOrders(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    const formatted = orders.map((ord) => ({
      ...ord,
      shippingAddress: JSON.parse(ord.shippingAddress),
      trackingHistory: ord.trackingHistory ? JSON.parse(ord.trackingHistory) : [],
    }));

    return {
      orders: formatted,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(orderId: string, currentUser: any) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    if (order.userId !== currentUser.id && currentUser.role !== 'admin') {
      throw new ForbiddenException('Você não tem permissão para visualizar este pedido.');
    }

    return {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
      trackingHistory: order.trackingHistory ? JSON.parse(order.trackingHistory) : [],
    };
  }

  async findAllAdmin(page = 1, limit = 20, status?: string, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerEmail: { contains: search } },
        { trackingCode: { contains: search } },
      ];
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    const formatted = orders.map((ord) => ({
      ...ord,
      shippingAddress: JSON.parse(ord.shippingAddress),
      trackingHistory: ord.trackingHistory ? JSON.parse(ord.trackingHistory) : [],
    }));

    return {
      orders: formatted,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateStatus(orderId: string, status: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: { items: true },
    });

    return {
      ...updated,
      shippingAddress: JSON.parse(updated.shippingAddress),
      trackingHistory: updated.trackingHistory ? JSON.parse(updated.trackingHistory) : [],
    };
  }
}
