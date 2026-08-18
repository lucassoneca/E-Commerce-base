import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTrackingDto {
  @ApiProperty({ example: 'NX98234177BR', required: false })
  @IsString()
  @IsOptional()
  trackingCode?: string;

  @ApiProperty({ example: 'Correios Sedex', required: false })
  @IsString()
  @IsOptional()
  carrier?: string;

  @ApiProperty({
    example: 'IN_TRANSIT',
    enum: ['PREPARING', 'COLLECTED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'],
    required: false,
  })
  @IsEnum(['PREPARING', 'COLLECTED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'])
  @IsOptional()
  shippingStatus?: string;

  @ApiProperty({ example: 'Em até 2 dias úteis', required: false })
  @IsString()
  @IsOptional()
  estimatedDelivery?: string;
}

export class AddTrackingEventDto {
  @ApiProperty({ example: 'Objeto saiu para entrega ao destinatário' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'SAIU_ENTREGA' })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({ example: 'Unidade de Distribuição - São Paulo / SP' })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({ example: 'Carteiro saiu para realização da entrega.' })
  @IsString()
  @IsNotEmpty()
  description: string;
}
