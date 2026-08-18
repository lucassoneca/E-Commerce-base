const prisma = require('../config/prisma');
const { AppError } = require('../utils/apiResponse');

class OrderService {
  /**
   * Cria um novo pedido vinculado ao usuário autenticado (JWT)
   * Recalcula preços no servidor para evitar adulteração de valores
   */
  static async createOrder(userId, { items, shippingAddress, paymentMethod, customerPhone }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('Usuário não encontrado.', 404);
    }

    // 1. Validar e buscar produtos no banco
    const productIds = items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (dbProducts.length !== items.length) {
      throw new AppError('Um ou mais produtos selecionados não foram encontrados.', 400);
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // 2. Verificar estoque e calcular subtotal genuíno
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (product.stock < item.quantity) {
        throw new AppError(
          `Estoque insuficiente para o produto "${product.name}". Disponível: ${product.stock} un.`,
          400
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

    // Frete grátis acima de R$ 500, senão R$ 29,90 fixo
    const shippingFee = subtotal >= 500 ? 0.0 : 29.90;
    const totalAmount = subtotal + shippingFee;
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

    // 3. Executar transação atômica: cria pedido + reduz estoque
    const order = await prisma.$transaction(async (tx) => {
      // Cria o pedido
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          totalAmount,
          subtotal,
          shippingFee,
          discount: 0,
          status: 'PAID', // Simulação de confirmação automática imediata
          paymentMethod: paymentMethod || 'PIX',
          paymentStatus: 'COMPLETED',
          customerName: user.name,
          customerEmail: user.email,
          customerPhone: customerPhone || null,
          shippingAddress: JSON.stringify(shippingAddress),
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });

      // Atualiza o estoque de cada produto
      for (const item of items) {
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
    };
  }

  /**
   * Busca pedidos do usuário autenticado
   */
  static async getUserOrders(userId, { page = 1, limit = 10 }) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
        },
      }),
      prisma.order.count({ where: { userId } }),
    ]);

    const formattedOrders = orders.map((ord) => ({
      ...ord,
      shippingAddress: JSON.parse(ord.shippingAddress),
    }));

    return {
      orders: formattedOrders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Busca detalhes de um pedido específico
   */
  static async getOrderById(orderId, currentUser) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    if (!order) {
      throw new AppError('Pedido não encontrado.', 404);
    }

    // Permissão: Apenas o dono do pedido ou um admin pode ver
    if (order.userId !== currentUser.id && currentUser.role !== 'admin') {
      throw new AppError('Você não tem permissão para visualizar este pedido.', 403);
    }

    return {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
    };
  }

  /**
   * [ADMIN] Lista todos os pedidos da loja com filtros
   */
  static async getAllOrders({ page = 1, limit = 20, status, search }) {
    const skip = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customerName: { contains: search } },
        { customerEmail: { contains: search } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    const formattedOrders = orders.map((ord) => ({
      ...ord,
      shippingAddress: JSON.parse(ord.shippingAddress),
    }));

    return {
      orders: formattedOrders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * [ADMIN] Atualiza status de um pedido
   */
  static async updateOrderStatus(orderId, newStatus) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new AppError('Pedido não encontrado.', 404);
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus },
      include: { items: true },
    });

    return {
      ...updated,
      shippingAddress: JSON.parse(updated.shippingAddress),
    };
  }
}

module.exports = OrderService;
