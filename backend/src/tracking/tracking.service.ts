import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTrackingDto, AddTrackingEventDto } from './dto/update-tracking.dto';

/** A consulta é pública: mostra só o primeiro nome e a inicial ("Lucas S."). */
function maskName(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0]}.` : first;
}

@Injectable()
export class TrackingService {
  constructor(private prisma: PrismaService) {}

  async getTrackingInfo(codeOrNumber: string) {
    const trimmed = codeOrNumber.trim();

    const order = await this.prisma.order.findFirst({
      where: {
        OR: [
          { orderNumber: trimmed },
          { trackingCode: trimmed },
          { id: trimmed },
        ],
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException(
        'Nenhuma encomenda encontrada com este código de rastreio ou número de pedido.',
      );
    }

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      trackingCode: order.trackingCode,
      carrier: order.carrier || 'Correios Sedex',
      shippingStatus: order.shippingStatus || 'PREPARING',
      status: order.status,
      estimatedDelivery: order.estimatedDelivery || 'Em até 3 dias úteis',
      customerName: maskName(order.customerName),
      customerCityState: order.shippingAddress
        ? `${JSON.parse(order.shippingAddress).city} - ${JSON.parse(order.shippingAddress).state}`
        : null,
      items: order.items,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      trackingHistory: order.trackingHistory
        ? JSON.parse(order.trackingHistory)
        : [],
    };
  }

  async updateTracking(orderId: string, dto: UpdateTrackingDto) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado para atualização de rastreamento.');
    }

    const updateData: any = {};
    if (dto.trackingCode !== undefined) updateData.trackingCode = dto.trackingCode;
    if (dto.carrier !== undefined) updateData.carrier = dto.carrier;
    if (dto.shippingStatus !== undefined) updateData.shippingStatus = dto.shippingStatus;
    if (dto.estimatedDelivery !== undefined) updateData.estimatedDelivery = dto.estimatedDelivery;

    // Se o status de envio mudar para DELIVERED, atualiza o status do pedido para COMPLETED
    if (dto.shippingStatus === 'DELIVERED') {
      updateData.status = 'COMPLETED';
    } else if (dto.shippingStatus === 'IN_TRANSIT' || dto.shippingStatus === 'COLLECTED') {
      updateData.status = 'SHIPPED';
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: { items: true },
    });

    return {
      ...updated,
      shippingAddress: JSON.parse(updated.shippingAddress),
      trackingHistory: updated.trackingHistory ? JSON.parse(updated.trackingHistory) : [],
    };
  }

  async addEvent(orderId: string, dto: AddTrackingEventDto) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    const currentHistory = order.trackingHistory
      ? JSON.parse(order.trackingHistory)
      : [];

    const newEvent = {
      status: dto.status,
      title: dto.title,
      location: dto.location,
      description: dto.description,
      timestamp: new Date().toISOString(),
    };

    currentHistory.push(newEvent);

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        trackingHistory: JSON.stringify(currentHistory),
      },
      include: { items: true },
    });

    return {
      ...updated,
      shippingAddress: JSON.parse(updated.shippingAddress),
      trackingHistory: currentHistory,
    };
  }
}
