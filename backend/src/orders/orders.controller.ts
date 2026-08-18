import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Pedidos & Checkout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiOperation({ summary: 'Criar novo pedido autenticado com validação no backend' })
  @Post()
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateOrderDto) {
    const order = await this.ordersService.create(userId, dto);
    return {
      success: true,
      message: 'Pedido realizado e processado com sucesso!',
      data: { order },
    };
  }

  @ApiOperation({ summary: 'Listar histórico de pedidos do cliente autenticado' })
  @Get('my-orders')
  async findMyOrders(
    @CurrentUser('id') userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const result = await this.ordersService.findMyOrders(
      userId,
      parseInt(page || '1', 10),
      parseInt(limit || '10', 10),
    );
    return {
      success: true,
      data: result,
    };
  }

  @ApiOperation({ summary: 'Obter detalhes de um pedido por ID' })
  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() currentUser: any) {
    const order = await this.ordersService.findOne(id, currentUser);
    return {
      success: true,
      data: { order },
    };
  }

  @ApiOperation({ summary: '[Admin] Listar todos os pedidos da loja com filtros' })
  @Roles('admin')
  @UseGuards(RolesGuard)
  @Get('admin/all')
  async findAllAdmin(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const result = await this.ordersService.findAllAdmin(
      parseInt(page || '1', 10),
      parseInt(limit || '20', 10),
      status,
      search,
    );
    return {
      success: true,
      data: result,
    };
  }

  @ApiOperation({ summary: '[Admin] Atualizar status de um pedido' })
  @Roles('admin')
  @UseGuards(RolesGuard)
  @Patch('admin/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    const order = await this.ordersService.updateStatus(id, dto.status);
    return {
      success: true,
      message: 'Status do pedido atualizado com sucesso!',
      data: { order },
    };
  }
}
