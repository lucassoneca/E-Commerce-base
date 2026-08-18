import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GoogleAuthDto {
  @ApiProperty({ example: 'Lucas Silva', description: 'Nome do perfil do Google' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'lucas.google@gmail.com', description: 'E-mail do Google' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'google_123456789', description: 'ID exclusivo da conta Google' })
  @IsString()
  @IsNotEmpty()
  googleId: string;

  @ApiProperty({ example: 'https://...', description: 'Foto de avatar do Google', required: false })
  @IsString()
  @IsOptional()
  avatarUrl?: string;
}
