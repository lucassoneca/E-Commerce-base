import { Controller, Post, Body, Get, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { GoogleAuthDto } from './dto/google-auth.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';

/** 15 tentativas por IP a cada 15 minutos, contra força bruta. */
const AUTH_LIMIT = { default: { limit: 15, ttl: 15 * 60_000 } };

@ApiTags('Autenticação & Sessões')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Registrar novo cliente com senha criptografada' })
  @Throttle(AUTH_LIMIT)
  @Post('register')
  async register(@Body() dto: RegisterDto, @Req() req: Request) {
    const data = await this.authService.register(dto, req);
    return {
      success: true,
      message: 'Cadastro realizado com sucesso!',
      data,
    };
  }

  @ApiOperation({ summary: 'Autenticação com e-mail e senha' })
  @Throttle(AUTH_LIMIT)
  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request) {
    const data = await this.authService.login(dto, req);
    return {
      success: true,
      message: 'Login realizado com sucesso!',
      data,
    };
  }

  @ApiOperation({ summary: 'Login / Cadastro com ID token do Google, verificado no servidor' })
  @Throttle(AUTH_LIMIT)
  @Post('google')
  async googleAuth(@Body() dto: GoogleAuthDto, @Req() req: Request) {
    const data = await this.authService.googleAuth(dto, req);
    return {
      success: true,
      message: 'Autenticação com o Google realizada com sucesso!',
      data,
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter dados do perfil do usuário autenticado' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser('id') userId: string) {
    const user = await this.authService.getProfile(userId);
    return {
      success: true,
      data: { user },
    };
  }
}
