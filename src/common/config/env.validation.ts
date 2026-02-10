import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

/**
 * Enum para ambientes suportados
 */
enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

/**
 * Classe para validação de variáveis de ambiente
 *
 * Esta classe implementa validação estrita de todas as variáveis de ambiente
 * necessárias para a aplicação funcionar corretamente.
 *
 * **Princípios:**
 * - Fail-fast: Aplicação não inicia sem variáveis críticas
 * - Tipagem forte: Conversão automática de tipos
 * - Documentação: Cada variável está documentada
 *
 * **Como funciona:**
 * 1. As variáveis são lidas do process.env
 * 2. São transformadas em uma instância desta classe
 * 3. O class-validator verifica todas as constraints
 * 4. Se alguma validação falhar, a aplicação não inicia
 *
 * @example
 * ```typescript
 * // No ConfigModule
 * ConfigModule.forRoot({
 *   validate: validateEnvironmentVariables,
 * })
 * ```
 */
export class EnvironmentVariables {
  /**
   * Ambiente de execução da aplicação
   * @example 'development' | 'production' | 'test'
   */
  @IsEnum(Environment, {
    message: 'NODE_ENV deve ser: development, production ou test',
  })
  NODE_ENV: Environment;

  /**
   * Porta onde a aplicação irá escutar
   * @example 3000
   * @minimum 1024 - Portas abaixo de 1024 requerem privilégios root
   * @maximum 65535 - Limite máximo de portas TCP/IP
   */
  @IsNumber({}, { message: 'PORT deve ser um número' })
  @Min(1024, { message: 'PORT deve ser maior ou igual a 1024' })
  @Max(65535, { message: 'PORT deve ser menor ou igual a 65535' })
  PORT: number;

  /**
   * URL base do backend
   * @example 'http://localhost:3000'
   */
  @IsUrl(
    { require_tld: false },
    { message: 'BACKEND_URL_BASE deve ser uma URL válida' },
  )
  BACKEND_URL_BASE: string;

  /**
   * URL base do frontend (para CORS)
   * @example 'http://localhost:8081'
   */
  @IsUrl(
    { require_tld: false },
    { message: 'FRONTEND_URL_BASE deve ser uma URL válida' },
  )
  FRONTEND_URL_BASE: string;

  /**
   * Prefixo global das rotas da API
   * @example 'api/v1'
   */
  @IsString({ message: 'API_PREFIX deve ser uma string' })
  @IsNotEmpty({ message: 'API_PREFIX é obrigatório' })
  API_PREFIX: string;

  /**
   * String de conexão com o banco de dados PostgreSQL
   * @example 'postgresql://user:password@localhost:5432/db?schema=public'
   */
  @IsString({ message: 'DATABASE_URL deve ser uma string' })
  @IsNotEmpty({ message: 'DATABASE_URL é obrigatório' })
  DATABASE_URL: string;

  /**
   * Secret para assinar tokens JWT
   * @minimum 32 caracteres - Segurança mínima recomendada
   */
  @IsString({ message: 'JWT_SECRET deve ser uma string' })
  @MinLength(32, {
    message: 'JWT_SECRET deve ter no mínimo 32 caracteres para segurança',
  })
  JWT_SECRET: string;

  /**
   * Tempo de expiração do token JWT
   * @example '8d' (8 dias) | '24h' (24 horas) | '3600' (segundos)
   */
  @IsString({ message: 'JWT_EXPIRES_IN deve ser uma string' })
  @IsNotEmpty({ message: 'JWT_EXPIRES_IN é obrigatório' })
  JWT_EXPIRES_IN: string;

  /**
   * Secret para assinar refresh tokens
   * @minimum 32 caracteres - Segurança mínima recomendada
   */
  @IsString({ message: 'JWT_REFRESH_SECRET deve ser uma string' })
  @MinLength(32, {
    message: 'JWT_REFRESH_SECRET deve ter no mínimo 32 caracteres',
  })
  JWT_REFRESH_SECRET: string;

  /**
   * Tempo de expiração do refresh token
   * @example '30d' (30 dias)
   */
  @IsString({ message: 'JWT_REFRESH_EXPIRES_IN deve ser uma string' })
  @IsNotEmpty({ message: 'JWT_REFRESH_EXPIRES_IN é obrigatório' })
  JWT_REFRESH_EXPIRES_IN: string;

  /**
   * Número de rounds do algoritmo bcrypt
   * @example 10
   * @minimum 8 - Mínimo recomendado
   * @maximum 15 - Acima disso pode ser muito lento
   */
  @IsNumber({}, { message: 'BCRYPT_SALT_ROUNDS deve ser um número' })
  @Min(8, { message: 'BCRYPT_SALT_ROUNDS deve ser no mínimo 8' })
  @Max(15, { message: 'BCRYPT_SALT_ROUNDS deve ser no máximo 15' })
  BCRYPT_SALT_ROUNDS: number;

  /**
   * Origens permitidas para CORS
   * @example '*' | 'http://localhost:3000,http://localhost:4200'
   */
  @IsString({ message: 'CORS_ORIGIN deve ser uma string' })
  @IsNotEmpty({ message: 'CORS_ORIGIN é obrigatório' })
  CORS_ORIGIN: string;

  /**
   * Endpoint do MinIO
   * @example 'localhost'
   */
  @IsString({ message: 'MINIO_ENDPOINT deve ser uma string' })
  @IsNotEmpty({ message: 'MINIO_ENDPOINT é obrigatório' })
  MINIO_ENDPOINT: string;

  /**
   * Porta do MinIO
   * @example 9000
   */
  @IsNumber({}, { message: 'MINIO_PORT deve ser um número' })
  @Min(1, { message: 'MINIO_PORT deve ser maior que 0' })
  @Max(65535, { message: 'MINIO_PORT deve ser menor ou igual a 65535' })
  MINIO_PORT: number;

  /**
   * Usuário do MinIO
   * @example 'minioadmin'
   */
  @IsString({ message: 'MINIO_USER deve ser uma string' })
  @IsNotEmpty({ message: 'MINIO_USER é obrigatório' })
  MINIO_USER: string;

  /**
   * Senha do MinIO
   * @example 'minioadmin'
   */
  @IsString({ message: 'MINIO_PASSWORD deve ser uma string' })
  @IsNotEmpty({ message: 'MINIO_PASSWORD é obrigatório' })
  MINIO_PASSWORD: string;

  /**
   * Access Key do MinIO
   */
  @IsString({ message: 'MINIO_ACCESS_KEY deve ser uma string' })
  @IsNotEmpty({ message: 'MINIO_ACCESS_KEY é obrigatório' })
  MINIO_ACCESS_KEY: string;

  /**
   * Secret Key do MinIO
   */
  @IsString({ message: 'MINIO_SECRET_KEY deve ser uma string' })
  @IsNotEmpty({ message: 'MINIO_SECRET_KEY é obrigatório' })
  MINIO_SECRET_KEY: string;

  /**
   * Bucket padrão do MinIO
   * @example 'storage'
   */
  @IsString({ message: 'MINIO_BUCKET deve ser uma string' })
  @IsNotEmpty({ message: 'MINIO_BUCKET é obrigatório' })
  MINIO_BUCKET: string;

  /**
   * Nível de log da aplicação
   * @example 'debug' | 'info' | 'warn' | 'error'
   * @optional - Padrão: 'info'
   */
  @IsOptional()
  @IsEnum(['debug', 'info', 'warn', 'error'], {
    message: 'LOG_LEVEL deve ser: debug, info, warn ou error',
  })
  LOG_LEVEL?: string = 'info';

  /**
   * Timeout padrão para requisições HTTP (em milissegundos)
   * @example 60000 (60 segundos)
   * @optional - Padrão: 60000
   */
  @IsOptional()
  @IsNumber({}, { message: 'REQUEST_TIMEOUT deve ser um número' })
  @Min(1000, { message: 'REQUEST_TIMEOUT deve ser no mínimo 1000ms (1s)' })
  @Max(300000, {
    message: 'REQUEST_TIMEOUT deve ser no máximo 300000ms (5min)',
  })
  REQUEST_TIMEOUT?: number = 60000;

  /**
   * Timeout para requisições de upload (em milissegundos)
   * @example 600000 (10 minutos)
   * @optional - Padrão: 600000
   */
  @IsOptional()
  @IsNumber({}, { message: 'UPLOAD_TIMEOUT deve ser um número' })
  @Min(60000, { message: 'UPLOAD_TIMEOUT deve ser no mínimo 60000ms (1min)' })
  @Max(1800000, {
    message: 'UPLOAD_TIMEOUT deve ser no máximo 1800000ms (30min)',
  })
  UPLOAD_TIMEOUT?: number = 600000;

  /**
   * TTL (Time To Live) para rate limiting global (em milissegundos)
   * @example 60000 (1 minuto)
   * @optional - Padrão: 60000
   */
  @IsOptional()
  @IsNumber({}, { message: 'RATE_LIMIT_TTL deve ser um número' })
  @Min(1000, { message: 'RATE_LIMIT_TTL deve ser no mínimo 1000ms' })
  RATE_LIMIT_TTL?: number = 60000;

  /**
   * Limite de requisições para rate limiting global
   * @example 60 (60 requisições por TTL)
   * @optional - Padrão: 60
   */
  @IsOptional()
  @IsNumber({}, { message: 'RATE_LIMIT_LIMIT deve ser um número' })
  @Min(1, { message: 'RATE_LIMIT_LIMIT deve ser no mínimo 1' })
  RATE_LIMIT_LIMIT?: number = 60;

  /**
   * TTL para rate limiting de autenticação (em milissegundos)
   * @example 900000 (15 minutos)
   * @optional - Padrão: 900000
   */
  @IsOptional()
  @IsNumber({}, { message: 'RATE_LIMIT_AUTH_TTL deve ser um número' })
  @Min(60000, { message: 'RATE_LIMIT_AUTH_TTL deve ser no mínimo 60000ms' })
  RATE_LIMIT_AUTH_TTL?: number = 900000;

  /**
   * Limite de tentativas de login
   * @example 5 (5 tentativas por TTL)
   * @optional - Padrão: 5
   */
  @IsOptional()
  @IsNumber({}, { message: 'RATE_LIMIT_AUTH_LIMIT deve ser um número' })
  @Min(1, { message: 'RATE_LIMIT_AUTH_LIMIT deve ser no mínimo 1' })
  RATE_LIMIT_AUTH_LIMIT?: number = 5;

  /**
   * TTL para rate limiting de upload (em milissegundos)
   * @example 3600000 (1 hora)
   * @optional - Padrão: 3600000
   */
  @IsOptional()
  @IsNumber({}, { message: 'RATE_LIMIT_UPLOAD_TTL deve ser um número' })
  @Min(60000, { message: 'RATE_LIMIT_UPLOAD_TTL deve ser no mínimo 60000ms' })
  RATE_LIMIT_UPLOAD_TTL?: number = 3600000;

  /**
   * Limite de uploads por TTL
   * @example 5 (5 uploads por hora)
   * @optional - Padrão: 5
   */
  @IsOptional()
  @IsNumber({}, { message: 'RATE_LIMIT_UPLOAD_LIMIT deve ser um número' })
  @Min(1, { message: 'RATE_LIMIT_UPLOAD_LIMIT deve ser no mínimo 1' })
  RATE_LIMIT_UPLOAD_LIMIT?: number = 5;
}

/**
 * Função para validar variáveis de ambiente
 *
 * Esta função é chamada durante a inicialização do ConfigModule e garante
 * que todas as variáveis de ambiente estejam presentes e válidas.
 *
 * **Comportamento:**
 * - Se alguma validação falhar, lança um erro e a aplicação não inicia
 * - Converte automaticamente strings para números quando necessário
 * - Aplica valores padrão para variáveis opcionais
 *
 * @param config - Objeto com as variáveis de ambiente do process.env
 * @returns Objeto validado e tipado com as variáveis de ambiente
 * @throws Error - Se alguma validação falhar
 *
 * @example
 * ```typescript
 * // No app.module.ts
 * ConfigModule.forRoot({
 *   isGlobal: true,
 *   validate: validateEnvironmentVariables,
 * })
 * ```
 */
export function validateEnvironmentVariables(
  config: Record<string, unknown>,
): EnvironmentVariables {
  // Transformar o objeto simples em uma instância da classe
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true, // Converte strings para números automaticamente
  });

  // Validar a instância
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false, // Não pular propriedades faltantes
    whitelist: false, // PERMITIR propriedades não decoradas (variáveis do sistema)
    forbidNonWhitelisted: false, // NÃO lançar erro para variáveis extras (sistema)
  });

  // Se houver erros, formatar e lançar exceção
  if (errors.length > 0) {
    const errorMessages = errors
      .map((error) => {
        const constraints = error.constraints
          ? Object.values(error.constraints)
          : [];
        return `  ❌ ${error.property}: ${constraints.join(', ')}`;
      })
      .join('\n');

    throw new Error(
      `\n\n╔═══════════════════════════════════════════════════════════════╗
║ ❌ ERRO: Variáveis de Ambiente Inválidas ou Ausentes          ║
╚═══════════════════════════════════════════════════════════════╝

A aplicação não pode iniciar devido aos seguintes erros de validação:

${errorMessages}

Por favor, verifique seu arquivo .env e corrija os erros acima.
`,
    );
  }

  return validatedConfig;
}
