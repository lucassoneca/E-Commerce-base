export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://nexus:nexus@localhost:5433/nexus_test';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.JWT_SECRET = 'segredo-usado-somente-nos-testes-automatizados';
process.env.CORS_ORIGIN = 'https://loja.exemplo.com';
process.env.GOOGLE_CLIENT_ID = 'cliente-de-teste.apps.googleusercontent.com';
