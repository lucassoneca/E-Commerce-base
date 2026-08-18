import {
  Controller,
  Get,
  Put,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { TrackingService } from './tracking.service';
import { UpdateTrackingDto, AddTrackingEventDto } from './dto/update-tracking.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Rastreamento & Logística de Envio')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @ApiOperation({ summary: 'Consultar status de rastreio por código ou número de pedido' })
  @Get(':codeOrNumber')
  async getTracking(@Param('codeOrNumber') codeOrNumber: string) {
    const tracking = await this.trackingService.getTrackingInfo(codeOrNumber);
    return {
      success: true,
      data: { tracking },
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Atualizar código de rastreio e transportadora' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Put('orders/:orderId')
  async updateTracking(
    @Param('orderId') orderId: string,
    @Body() dto: UpdateTrackingDto,
  ) {
    const order = await this.trackingService.updateTracking(orderId, dto);
    return {
      success: true,
      message: 'Dados de rastreamento logístico atualizados!',
      data: { order },
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Adicionar nova movimentação no histórico de envio' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('orders/:orderId/events')
  async addEvent(
    @Param('orderId') orderId: string,
    @Body() dto: AddTrackingEventDto,
  ) {
    const order = await this.trackingService.addEvent(orderId, dto);
    return {
      success: true,
      message: 'Novo evento de rastreamento adicionado com sucesso!',
      data: { order },
    };
  }
}
