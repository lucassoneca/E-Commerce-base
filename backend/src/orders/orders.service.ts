import { randomBytes } from 'crypto';
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getPagination } from '../common/pagination';
import { CreateOrderDto } from './dto/create-order.dto';

const FREE_SHIPPING_CENTS = 500_00;
const SHIPPING_CENTS = 29_90;

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuário autenticado não encontrado.');
    }

    // Junta linhas repetidas do mesmo produto antes de conferir o estoque.
    const quantities = new Map<string, number>();
    for (const { productId, quantity } of dto.items) {
      quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
    }
    const items = [...quantities].map(([productId, quantity]) => ({ productId, quantity }));

    const productIds = items.map((i) => i.productId);
    const dbProducts = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (dbProducts.length !== items.length) {
      throw new BadRequestException('Um ou mais produtos do pedido não existem no catálogo.');
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Soma em centavos para não acumular erro de ponto flutuante.
    let subtotalCents = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Estoque insuficiente para "${product.name}". Disponível: ${product.stock} un.`,
        );
      }

      const itemCents = Math.round(product.price * 100) * item.quantity;
      subtotalCents += itemCents;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productPrice: product.price,
        productImage: product.imageUrl,
        quantity: item.quantity,
        total: itemCents / 100,
      });
    }

    const shippingCents = subtotalCents >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
    const subtotal = subtotalCents / 100;
    const shippingFee = shippingCents / 100;
    const totalAmount = (subtotalCents + shippingCents) / 100;
    // Aleatórios de verdade: a consulta de rastreio é pública e não pode ser enumerável.
    const orderNumber = `ORD-${randomBytes(5).toString('hex').toUpperCase()}`;
    const trackingCode = `NX${randomBytes(5).toString('hex').toUpperCase()}BR`;

    // Evento inicial da linha do tempo de rastreamento
    const initialTrackingHistory = [
      {
        status: 'PEDIDO_REALIZADO',
        title: 'Pedido de Exemplo Recebido',
        location: `${dto.shippingAddress.city} - ${dto.shippingAddress.state}`,
        description: 'Seu pedido foi registrado com sucesso na plataforma NEXUS Store.',
        timestamp: new Date().toISOString(),
      },
      {
        status: 'PAGAMENTO_APROVADO',
        title: 'Pagamento Simulado',
        location: 'São Paulo - SP',
        description: `Demonstração: pagamento via ${dto.paymentMethod} simulado, sem cobrança.`,
        timestamp: new Date().toISOString(),
      },
      {
        status: 'EM_SEPARACAO',
        title: 'Em Separação e Embalagem',
        location: 'Centro de Distribuição NEXUS',
        description: 'Etapa simulada: nenhum produto será enviado.',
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
          // Não há integração com meio de pagamento: nenhum pedido gera cobrança.
          paymentStatus: 'SIMULATED',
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

      // Baixa condicional: se outra compra levou o estoque depois da checagem acima,
      // nenhuma linha é alterada e a transação inteira é desfeita. A ordem fixa por
      // id evita deadlock entre pedidos com os mesmos produtos.
      const ordered = [...items].sort((a, b) => a.productId.localeCompare(b.productId));
      for (const item of ordered) {
        const { count } = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: {
            stock: { decrement: item.quantity },
          },
        });
        if (count === 0) {
          throw new BadRequestException(
            `Estoque insuficiente para "${productMap.get(item.productId).name}".`,
          );
        }
      }

      return newOrder;
    });

    return {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
      trackingHistory: order.trackingHistory ? JSON.parse(order.trackingHistory) : [],
    };
  }

  async findMyOrders(userId: string, rawPage = 1, rawLimit = 10) {
    const { page, limit, skip } = getPagination(rawPage, rawLimit, 10);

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

  async findAllAdmin(rawPage = 1, rawLimit = 20, status?: string, search?: string) {
    const { page, limit, skip } = getPagination(rawPage, rawLimit, 20);
    const where: any = {};

    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerEmail: { contains: search, mode: 'insensitive' } },
        { trackingCode: { contains: search, mode: 'insensitive' } },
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
