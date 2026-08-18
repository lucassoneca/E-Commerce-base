const prisma = require('../config/prisma');
const { hashPassword, comparePassword } = require('../utils/passwordUtils');
const { generateToken } = require('../utils/jwtUtils');
const { AppError } = require('../utils/apiResponse');
const AuditLogService = require('./auditLogService');

class AuthService {
  /**
   * Registro de um novo usuário comum (role: customer)
   */
  static async register({ name, email, password }, req) {
    const normalizedEmail = email.toLowerCase().trim();

    // Verifica se e-mail já existe
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new AppError('Este endereço de e-mail já está cadastrado no sistema.', 409);
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'customer',
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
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

    // Registra auditoria de login automático pós-cadastro
    await AuditLogService.recordLogin({
      userId: user.id,
      email: user.email,
      req,
      method: 'credentials',
      status: 'success',
    });

    // Gera token JWT
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  }

  /**
   * Login com E-mail e Senha
   */
  static async login({ email, password }, req) {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.password) {
      // Registra falha de login no log de auditoria
      await AuditLogService.recordLogin({
        userId: null,
        email: normalizedEmail,
        req,
        method: 'credentials',
        status: 'failed',
      });
      throw new AppError('Credenciais inválidas. Verifique seu e-mail e senha.', 401);
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      await AuditLogService.recordLogin({
        userId: user.id,
        email: normalizedEmail,
        req,
        method: 'credentials',
        status: 'failed',
      });
      throw new AppError('Credenciais inválidas. Verifique seu e-mail e senha.', 401);
    }

    // Registra sucesso no log de auditoria
    await AuditLogService.recordLogin({
      userId: user.id,
      email: user.email,
      req,
      method: 'credentials',
      status: 'success',
    });

    const token = generateToken({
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

  /**
   * Login/Cadastro via Google OAuth
   */
  static async googleLogin({ name, email, googleId, avatarUrl }, req) {
    const normalizedEmail = email.toLowerCase().trim();

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email: normalizedEmail }],
      },
    });

    if (user) {
      // Atualiza googleId e avatar se ainda não associados
      if (!user.googleId || !user.avatarUrl) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: user.googleId || googleId,
            avatarUrl: user.avatarUrl || avatarUrl,
          },
        });
      }
    } else {
      // Cria novo usuário via Google
      user = await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          googleId,
          avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
          role: 'customer',
        },
      });
    }

    // Registra log de auditoria do Google
    await AuditLogService.recordLogin({
      userId: user.id,
      email: user.email,
      req,
      method: 'google',
      status: 'success',
    });

    const token = generateToken({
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

  /**
   * Obtém os dados do perfil autenticado
   */
  static async getProfile(userId) {
    const user = await prisma.user.findUnique({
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
      throw new AppError('Usuário não encontrado.', 404);
    }

    return user;
  }
}

module.exports = AuthService;
