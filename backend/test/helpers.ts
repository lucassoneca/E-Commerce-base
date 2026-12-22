import { randomUUID } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

export async function createTestApp() {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = configureApp(module.createNestApplication<NestExpressApplication>());
  await app.init();

  const prisma = app.get(PrismaService);
  const jwt = app.get(JwtService);

  return {
    app,
    prisma,
    http: app.getHttpServer(),

    async createUser(role: 'customer' | 'admin' = 'customer') {
      const user = await prisma.user.create({
        data: { name: 'Maria Souza Lima', email: `${randomUUID()}@teste.com`, role },
      });
      return { user, auth: `Bearer ${jwt.sign({ id: user.id })}` };
    },

    createProduct(data: { price?: number; stock?: number; name?: string; categoryId?: string } = {}) {
      return prisma.product.create({
        data: {
          name: 'Produto',
          slug: randomUUID(),
          description: 'Descrição',
          price: 100,
          stock: 10,
          imageUrl: 'https://exemplo.com/p.jpg',
          ...data,
        },
      });
    },
  };
}

export type TestContext = Awaited<ReturnType<typeof createTestApp>>;

export function orderPayload(items: { productId: string; quantity: number }[]) {
  return {
    items,
    paymentMethod: 'PIX',
    shippingAddress: {
      street: 'Av. Paulista',
      number: '1000',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
    },
  };
}
