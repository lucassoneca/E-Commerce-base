import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { GoogleAuthDto } from './dto/google-auth.dto';
import { GoogleTokenVerifier } from './google-token.verifier';
import * as bcrypt from 'bcryptjs';
import { Request } from 'express';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private googleVerifier: GoogleTokenVerifier,
  ) {}

  private async recordAuditLog(
    email: string,
    req: Request,
    userId: string | null = null,
    method = 'credentials',
    status = 'success',
  ) {
    try {
      // req.ip respeita "trust proxy"; ler X-Forwarded-For direto permitiria forjar o IP.
      const ipAddress = req.ip || 'desconhecido';

      const userAgent = req.headers['user-agent'] || 'NestJS-Client';

      await this.prisma.loginLog.create({
        data: {
          userId,
          email,
          ipAddress,
          userAgent,
          method,
          status,
        },
      });
    } catch (e) {
      // Ignora erro de log para não barrar autenticação
    }
  }

  async register(dto: RegisterDto, req: Request) {
    const email = dto.email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Este e-mail já está cadastrado no sistema.');
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        password: hashedPassword,
        role: 'customer',
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(dto.name)}`,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    await this.recordAuditLog(user.email, req, user.id, 'credentials', 'success');

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  }

  async login(dto: LoginDto, req: Request) {
    const email = dto.email.toLowerCase().trim();

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      await this.recordAuditLog(email, req, null, 'credentials', 'failed');
      throw new UnauthorizedException('Credenciais inválidas. Verifique seu e-mail e senha.');
    }

    const isValid = await bcrypt.compare(dto.password, user.password);

    if (!isValid) {
      await this.recordAuditLog(email, req, user.id, 'credentials', 'failed');
      throw new UnauthorizedException('Credenciais inválidas. Verifique seu e-mail e senha.');
    }

    await this.recordAuditLog(user.email, req, user.id, 'credentials', 'success');

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  async googleAuth(dto: GoogleAuthDto, req: Request) {
    const profile = await this.googleVerifier.verify(dto.credential);

    let user = await this.prisma.user.findUnique({ where: { googleId: profile.googleId } });

    if (!user) {
      // Não vincula automaticamente a uma conta com senha: o cadastro não confirma
      // e-mail, então o dono da conta existente pode não ser o dono do e-mail.
      const sameEmail = await this.prisma.user.findUnique({ where: { email: profile.email } });
      if (sameEmail) {
        await this.recordAuditLog(profile.email, req, sameEmail.id, 'google', 'blocked');
        throw new ConflictException('Já existe uma conta com este e-mail. Entre com sua senha.');
      }

      user = await this.prisma.user.create({
        data: {
          name: profile.name,
          email: profile.email,
          googleId: profile.googleId,
          avatarUrl:
            profile.avatarUrl ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile.name)}`,
          role: 'customer',
        },
      });
    }

    await this.recordAuditLog(user.email, req, user.id, 'google', 'success');

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        _count: {
          select: { orders: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return user;
  }
}
