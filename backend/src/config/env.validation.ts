import { plainToInstance } from 'class-transformer';
import { IsIn, IsNotEmpty, IsOptional, IsString, MinLength, validateSync } from 'class-validator';

/** Segredo que já esteve publicado no repositório: qualquer pessoa pode forjar tokens com ele. */
const LEAKED_SECRETS = [
  'nexus_super_secret_jwt_key_2026_production_grade_token_secure',
  'insira_uma_chave_super_secreta_com_mais_de_32_caracteres',
];

class EnvironmentVariables {
  @IsOptional()
  @IsIn(['development', 'test', 'production'])
  NODE_ENV?: string;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @MinLength(32, { message: 'JWT_SECRET deve ter ao menos 32 caracteres' })
  JWT_SECRET: string;

  @IsOptional()
  @IsString()
  JWT_EXPIRES_IN?: string;

  @IsOptional()
  @IsString()
  CORS_ORIGIN?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_ID?: string;
}

/** Endereço público da loja, usado em produção quando CORS_ORIGIN não é definida. */
export const STORE_ORIGIN = 'https://lojalucas.vercel.app';

export function parseOrigins(value?: string): string[] {
  return (value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

/** Origens aceitas pela API. "*" é ignorado: a API nunca fica aberta a qualquer site. */
export function allowedOrigins(value: string | undefined, isProduction: boolean): string[] {
  const origins = parseOrigins(value).filter((origin) => origin !== '*');
  if (origins.length > 0) return origins;
  return isProduction ? [STORE_ORIGIN] : ['http://localhost:5173', 'http://127.0.0.1:5173'];
}

/** Impede que a API suba sem banco ou com segredo JWT ausente ou inseguro. */
export function validateEnv(raw: Record<string, unknown>) {
  const env = plainToInstance(EnvironmentVariables, raw);
  const problems = validateSync(env, { skipMissingProperties: false }).flatMap((error) =>
    Object.values(error.constraints ?? {}),
  );

  if (LEAKED_SECRETS.includes(env.JWT_SECRET)) {
    problems.push('JWT_SECRET usa um valor de exemplo público; gere um novo');
  }

  if (problems.length > 0) {
    throw new Error(`Configuração inválida:\n- ${problems.join('\n- ')}`);
  }
  return raw;
}
