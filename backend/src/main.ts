import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  const logger = new Logger('NestBootstrap');
  const app = await NestFactory.create(AppModule);

  // 1. Prefixo Global para todas as rotas da API (/api/...)
  app.setGlobalPrefix('api');

  // 2. Proteção de Cabeçalhos HTTP com Helmet
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  // 3. CORS com suporte a credenciais e origens autorizadas
  app.enableCors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // 4. Pipe Global de Validação Estrita de DTOs com class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      forbidNonWhitelisted: false,
    }),
  );

  // 5. Documentação Interativa Swagger / OpenAPI
  const config = new DocumentBuilder()
    .setTitle('NEXUS Store - API Enterprise (NestJS)')
    .setDescription(
      'Documentação oficial e interativa dos endpoints RESTful do Catálogo e E-commerce comercial NEXUS Store.',
    )
    .setVersion('2.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 5000;
  await app.listen(port);

  logger.log(`🚀 Servidor NestJS rodando com sucesso na porta ${port}`);
  logger.log(`📚 Documentação Swagger OpenAPI: http://localhost:${port}/api/docs`);
  logger.log(`📦 Catálogo de Produtos: http://localhost:${port}/api/products`);
  logger.log(`🚚 Rastreamento de Encomendas: http://localhost:${port}/api/tracking/ORD-982341`);
}

bootstrap();
