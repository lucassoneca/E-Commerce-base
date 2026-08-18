import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @ApiProperty({ example: 'iPhone 16 Pro Max 256GB' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'iphone-16-pro-max-256gb', required: false })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'Smartphone com acabamento em titânio e chip A18 Pro.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 8999.00 })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({ example: 9999.00, required: false })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  compareAtPrice?: number;

  @ApiProperty({ example: 15 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 'https://images.unsplash.com/...' })
  @IsString()
  @IsNotEmpty()
  imageUrl: string;

  @ApiProperty({ example: ['https://...'], required: false })
  @IsOptional()
  gallery?: string[] | string;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  featured?: boolean;

  @ApiProperty({ example: 'apple, celular, smartphone', required: false })
  @IsString()
  @IsOptional()
  tags?: string;

  @ApiProperty({ example: { Tela: '6.9 OLED', Bateria: '33h' }, required: false })
  @IsOptional()
  specs?: any;

  @ApiProperty({ example: 'uuid-da-categoria', required: false })
  @IsString()
  @IsOptional()
  categoryId?: string;
}
