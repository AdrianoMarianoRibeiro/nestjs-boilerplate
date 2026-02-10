import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiProperty } from '@nestjs/swagger';

/**
 * Classe de resposta para documentar a estrutura de segurança e performance
 */
class BootstrapSecurityResponse {
  @ApiProperty({
    description: 'Recursos de segurança habilitados',
    example: [
      '🔒 Helmet (Security Headers)',
      '🗜️  Compression (Brotli/Gzip)',
      '🚦 Rate Limiting (3 níveis)',
      '✅ CORS',
      '📝 Logger Estruturado (Pino)',
      '⏱️  Request Timeout',
      '✔️  Validação ENV',
    ],
  })
  securityFeatures: string[];

  @ApiProperty({
    description: 'Configurações de performance',
    example: {
      bodyLimit: '10MB',
      compression: 'Brotli/Gzip/Deflate',
      trustProxy: true,
      requestTimeout: '60s',
      uploadTimeout: '10min',
      logger: 'Pino (JSON em produção, Pretty em dev)',
    },
  })
  performanceConfig: object;
}

/**
 * Decorator para documentar as configurações de Bootstrap da aplicação
 *
 * Este decorator documenta todas as configurações de segurança, performance
 * e boas práticas implementadas no main.ts da aplicação.
 *
 * @returns Decorator combinado com documentação Swagger
 *
 * @example
 * ```typescript
 * // Este decorator é conceitual para documentação do main.ts
 * // Não é aplicado diretamente a nenhum endpoint
 * ```
 *
 * **Configurações de Segurança Implementadas:**
 *
 * 1. **Helmet (@fastify/helmet)**
 *    - Proteção contra ataques XSS
 *    - Content Security Policy (CSP)
 *    - Prevenção de Clickjacking
 *    - Remoção de headers que expõem informações sensíveis
 *    - Configuração compatível com Swagger UI
 *
 * 2. **CORS (@fastify/cors)**
 *    - Modo Desenvolvimento: Todas as origens permitidas
 *    - Modo Produção: Apenas origens listadas em CORS_ORIGINS
 *    - Suporte a credenciais (cookies, auth headers)
 *    - Cache de preflight de 24 horas
 *    - Métodos HTTP: GET, HEAD, PUT, PATCH, POST, DELETE, OPTIONS
 *
 * 3. **Rate Limiting (@nestjs/throttler + ThrottlerProxyGuard)**
 *    - Proteção contra ataques de força bruta e DDoS
 *    - **3 níveis de rate limiting:**
 *      - Global: 60 requisições/minuto (proteção geral)
 *      - Auth: 5 tentativas de login/15 minutos (brute force protection)
 *      - Upload: 5 uploads/hora (proteção de recursos)
 *    - Bloqueio temporário após exceder limites (15 minutos)
 *    - Suporte a proxy/load balancer (extração correta de IP)
 *    - Ignora usuários ADMIN e health checks
 *    - Custom guard com mensagens em português
 *
 * 4. **Validação de Variáveis de Ambiente**
 *    - Validação estrita com class-validator
 *    - Fail-fast: aplicação não inicia sem variáveis críticas
 *    - Conversão automática de tipos
 *    - Documentação inline de cada variável
 *    - Valores padrão para variáveis opcionais
 *
 * 5. **Logger Estruturado (Pino)**
 *    - Produção: Logs em JSON (integração com ELK, Grafana)
 *    - Desenvolvimento: Pretty print colorido
 *    - Request ID automático para rastreamento
 *    - Serialização de req/res otimizada
 *    - Redação de dados sensíveis (password, token, authorization)
 *    - Níveis configuráveis (debug, info, warn, error)
 *
 * 6. **Request Timeout**
 *    - Timeout padrão: 60 segundos
 *    - Timeout para uploads: 10 minutos
 *    - Previne requisições travadas (DoS protection)
 *    - Configurável por rota
 *    - Mensagem de erro personalizada
 *
 * 7. **Validação de DTOs**
 *    - ValidationPipe global com class-validator
 *    - Transform automático de tipos
 *    - Whitelist de propriedades permitidas
 *    - Erro quando propriedades extras são enviadas
 *    - Conversão implícita de tipos habilitada
 *
 * **Configurações de Performance:**
 *
 * 1. **Compressão (@fastify/compress)**
 *    - Suporte a Brotli (melhor compressão), Gzip e Deflate
 *    - Compressão aplicada em respostas > 2KB (otimizado)
 *    - Apenas para tipos MIME comprimíveis (text/*, JSON, JS)
 *    - Não comprime imagens, vídeos e arquivos já comprimidos
 *    - Reduz largura de banda em até 70%
 *    - Habilitado globalmente
 *
 * 2. **Fastify Optimizations**
 *    - Logger nativo Pino (mais rápido que Winston)
 *    - Body limit: 10MB (ajustável)
 *    - Trust Proxy: Habilitado para load balancers/nginx
 *    - Ignore Trailing Slash: Rotas flexíveis
 *    - Case Insensitive: URLs case-insensitive
 *    - Request ID tracking para logs distribuídos
 *    - Connection timeout: 60s
 *    - Keep-Alive timeout: 72s
 *    - Snapshot habilitado para debugging
 *
 * 3. **Multipart/Upload**
 *    - Limite por arquivo: 5MB
 *    - Máximo de arquivos: 5
 *    - Limite de campos de texto: 1MB
 *    - Proteção contra ataques de upload
 *
 * **Graceful Shutdown:**
 *
 * - Handlers para SIGTERM, SIGINT, SIGUSR2
 * - Timeout de 30 segundos para shutdown forçado
 * - Fechamento ordenado de conexões
 * - Tratamento de erros não capturados
 * - Suporte a hot reload (Nodemon/PM2)
 *
 * **Variáveis de Ambiente Requeridas:**
 *
 * ```env
 * # ============================================
 * # APPLICATION
 * # ============================================
 * NODE_ENV=production|development|test
 * PORT=3335
 * API_PREFIX=api/v1
 * BACKEND_URL_BASE=http://localhost:3335
 * FRONTEND_URL_BASE=http://localhost:8081
 *
 * # ============================================
 * # DATABASE
 * # ============================================
 * DATABASE_URL=postgresql://user:password@localhost:5432/db?schema=public
 *
 * # ============================================
 * # JWT
 * # ============================================
 * JWT_SECRET=seu-secret-com-no-minimo-32-caracteres
 * JWT_EXPIRES_IN=8d
 * JWT_REFRESH_SECRET=seu-refresh-secret-com-no-minimo-32-caracteres
 * JWT_REFRESH_EXPIRES_IN=30d
 *
 * # ============================================
 * # SECURITY
 * # ============================================
 * BCRYPT_SALT_ROUNDS=10
 *
 * # ============================================
 * # CORS
 * # ============================================
 * CORS_ORIGIN=*  # Ou lista separada por vírgula em produção
 *
 * # ============================================
 * # LOGGER (OPCIONAL)
 * # ============================================
 * LOG_LEVEL=debug  # debug | info | warn | error
 *
 * # ============================================
 * # REQUEST TIMEOUT (OPCIONAL)
 * # ============================================
 * REQUEST_TIMEOUT=60000     # 60 segundos
 * UPLOAD_TIMEOUT=600000     # 10 minutos
 *
 * # ============================================
 * # RATE LIMITING (OPCIONAL)
 * # ============================================
 * RATE_LIMIT_TTL=60000            # 1 minuto (em ms)
 * RATE_LIMIT_LIMIT=60             # 60 requisições
 * RATE_LIMIT_AUTH_TTL=900000      # 15 minutos (em ms)
 * RATE_LIMIT_AUTH_LIMIT=5         # 5 tentativas
 * RATE_LIMIT_UPLOAD_TTL=3600000   # 1 hora (em ms)
 * RATE_LIMIT_UPLOAD_LIMIT=5       # 5 uploads
 *
 * # ============================================
 * # MINIO OBJECT STORAGE
 * # ============================================
 * MINIO_ENDPOINT=localhost
 * MINIO_PORT=9000
 * MINIO_USER=minioadmin
 * MINIO_PASSWORD=minioadmin
 * MINIO_ACCESS_KEY=seu-access-key
 * MINIO_SECRET_KEY=seu-secret-key
 * MINIO_BUCKET=storage
 * ```
 *
 * **Códigos de Status HTTP:**
 *
 * - 200: Requisição bem-sucedida
 * - 400: Bad Request (validação falhou)
 * - 401: Unauthorized (token inválido/ausente)
 * - 403: Forbidden (sem permissão)
 * - 404: Not Found (recurso não encontrado)
 * - 429: Too Many Requests (rate limit excedido)
 * - 500: Internal Server Error
 * - 503: Service Unavailable
 *
 * **Headers de Segurança Aplicados (Helmet):**
 *
 * - X-Content-Type-Options: nosniff
 * - X-Frame-Options: SAMEORIGIN
 * - X-XSS-Protection: 1; mode=block
 * - Strict-Transport-Security: max-age=31536000
 * - Content-Security-Policy: (configurado)
 * - Remoção de X-Powered-By
 *
 * **Best Practices Implementadas:**
 *
 * 1. ✅ Clean Architecture
 * 2. ✅ SOLID Principles
 * 3. ✅ Security Headers (Helmet)
 * 4. ✅ Rate Limiting (3 níveis)
 * 5. ✅ Data Compression (Brotli/Gzip)
 * 6. ✅ CORS Configuration
 * 7. ✅ DTO Validation (class-validator)
 * 8. ✅ Graceful Shutdown
 * 9. ✅ Environment Validation (fail-fast)
 * 10. ✅ Error Handling
 * 11. ✅ Request Size Limits
 * 12. ✅ Trust Proxy Support
 * 13. ✅ Structured Logging (Pino)
 * 14. ✅ Request Timeout
 * 15. ✅ Swagger condicional (dev only)
 *
 * **Melhorias de Performance:**
 *
 * - 🚀 Fastify (3x mais rápido que Express)
 * - 🗜️  Compressão Brotli/Gzip (reduz até 70% do tamanho)
 * - ⚡ Keep-Alive connections
 * - 📦 Body limit otimizado
 * - 🎯 Request ID tracking
 * - 🔄 Graceful shutdown (zero downtime)
 * - 📝 Logger assíncrono (Pino - não bloqueia event loop)
 * - ⏱️  Connection pooling otimizado
 *
 * **Melhorias de Segurança:**
 *
 * - 🔒 Helmet Security Headers
 * - 🚦 Rate Limiting em 3 níveis (DDoS protection)
 * - ✅ CORS restritivo em produção
 * - 🛡️  DTO Validation (injection prevention)
 * - 🔐 JWT Authentication
 * - 👥 RBAC Authorization
 * - 📝 Input sanitization
 * - 🚫 X-Powered-By removal
 * - ⏱️  Request timeout (DoS prevention)
 * - ✔️  Environment validation (fail-fast)
 * - 🔍 Logger com redação de dados sensíveis
 */
export const ApiBootstrapDocumentation = () => {
  return applyDecorators(
    ApiOperation({
      summary: 'Documentação das configurações de Bootstrap',
      description: `
        Esta documentação descreve todas as configurações de segurança e performance
        implementadas no arquivo main.ts da aplicação.
        
        **Principais Recursos:**
        - Helmet para segurança HTTP
        - Compressão de dados (Brotli/Gzip/Deflate)
        - CORS configurável por ambiente
        - Rate Limiting em 3 níveis (global, auth, upload)
        - Validação de DTOs com class-validator
        - Validação de variáveis de ambiente (fail-fast)
        - Logger estruturado com Pino
        - Request timeout configurável
        - Swagger condicional (apenas em desenvolvimento)
        - Graceful Shutdown
        - Otimizações Fastify
      `,
    }),
    ApiResponse({
      status: 200,
      description: 'Configurações de segurança e performance aplicadas',
      type: BootstrapSecurityResponse,
      example: {
        securityFeatures: [
          '🔒 Helmet (Security Headers)',
          '🗜️  Compression (Brotli/Gzip)',
          '🚦 Rate Limiting (3 níveis)',
          '✅ CORS',
          '📝 Logger Estruturado (Pino)',
          '⏱️  Request Timeout',
          '✔️  Validação ENV',
        ],
        performanceConfig: {
          bodyLimit: '10MB',
          compression: 'Brotli/Gzip/Deflate',
          trustProxy: true,
          ignoreTrailingSlash: true,
          caseSensitive: false,
          requestTimeout: '60s',
          uploadTimeout: '10min',
          logger: 'Pino (JSON em produção, Pretty em dev)',
          rateLimiting: {
            global: '60 req/min',
            auth: '5 logins/15min',
            upload: '5 uploads/hora',
          },
        },
      },
    }),
  );
};
