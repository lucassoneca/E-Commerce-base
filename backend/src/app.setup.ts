import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { parseOrigins } from './config/env.validation';

const DEV_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

/** Configuração HTTP compartilhada entre o servidor real e os testes. */
export function configureApp(app: NestExpressApplication) {
  const config = app.get(ConfigService);
  const isProduction = config.get<string>('NODE_ENV') === 'production';

  // Em produção há exatamente um proxy (Render) na frente da API. Sem isto,
  // todos os clientes teriam o mesmo IP no rate limit e na auditoria.
  if (isProduction) {
    app.set('trust proxy', 1);
  }

  app.setGlobalPrefix('api');
  // CSP desligada porque a interface do Swagger usa scripts inline.
  app.use(helmet({ contentSecurityPolicy: false }));

  const origins = parseOrigins(config.get<string>('CORS_ORIGIN'));
  app.enableCors({
    origin: origins.length > 0 ? origins : DEV_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  return app;
}
