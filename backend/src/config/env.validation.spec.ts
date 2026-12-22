import { parseOrigins, validateEnv } from './env.validation';

const valid = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://localhost/db',
  JWT_SECRET: 'x'.repeat(48),
  CORS_ORIGIN: 'https://loja.com',
};

describe('validateEnv', () => {
  it('aceita configuração completa', () => {
    expect(validateEnv(valid)).toEqual(valid);
  });

  it.each([
    ['segredo ausente', { JWT_SECRET: undefined }],
    ['segredo curto', { JWT_SECRET: 'curto' }],
    ['segredo publicado no repositório', { JWT_SECRET: 'nexus_super_secret_jwt_key_2026_production_grade_token_secure' }],
    ['banco ausente', { DATABASE_URL: undefined }],
    ['CORS aberto em produção', { CORS_ORIGIN: '*' }],
    ['CORS ausente em produção', { CORS_ORIGIN: undefined }],
  ])('recusa %s', (_, override) => {
    expect(() => validateEnv({ ...valid, ...override })).toThrow('Configuração inválida');
  });
});

it('parseOrigins remove espaços, barras finais e vazios', () => {
  expect(parseOrigins(' https://a.com/ , ,https://b.com')).toEqual(['https://a.com', 'https://b.com']);
});
