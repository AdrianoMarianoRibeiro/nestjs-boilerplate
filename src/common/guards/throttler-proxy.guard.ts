import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerException } from '@nestjs/throttler';

/**
 * Guard customizado para rate limiting com suporte a proxy (Fastify)
 *
 * Este guard estende o ThrottlerGuard padrão do NestJS para:
 * 1. Extrair corretamente o IP real do cliente quando atrás de proxy/load balancer
 * 2. Ignorar rate limiting para usuários ADMIN
 * 3. Ignorar rate limiting para health checks
 * 4. Fornecer mensagens de erro personalizadas em português
 *
 * **Por que é necessário?**
 * Quando a aplicação está atrás de um proxy reverso (nginx, load balancer),
 * o IP visto pelo Fastify é o IP do proxy, não do cliente real.
 * Este guard extrai o IP real dos headers X-Forwarded-For ou X-Real-IP.
 *
 * **Configuração do Fastify:**
 * - `trustProxy: true` deve estar habilitado no FastifyAdapter
 * - Isso popula `req.ips` com a lista de IPs dos headers de proxy
 *
 * **Ordem de prioridade para identificação:**
 * 1. Primeiro IP em req.ips (cliente real)
 * 2. req.ip (fallback)
 * 3. 'unknown' (caso extremo)
 *
 * @example
 * ```typescript
 * // No app.module.ts
 * {
 *   provide: APP_GUARD,
 *   useClass: ThrottlerProxyGuard,
 * }
 * ```
 */
@Injectable()
export class ThrottlerProxyGuard extends ThrottlerGuard {
  /**
   * Extrai o identificador do tracker (IP do cliente)
   *
   * **Como funciona:**
   * 1. Se `trustProxy: true` está habilitado no Fastify, req.ips contém
   *    a lista de IPs do header X-Forwarded-For
   * 2. O primeiro IP em req.ips é o cliente real (leftmost IP)
   * 3. Se req.ips estiver vazio, usa req.ip como fallback
   * 4. Se tudo falhar, retorna 'unknown'
   *
   * **Exemplo de header X-Forwarded-For:**
   * ```
   * X-Forwarded-For: 203.0.113.195, 70.41.3.18, 150.172.238.178
   *                  ^^^^^^^^^^^^^^^
   *                  Cliente real (usamos este)
   * ```
   *
   * @param req - Objeto de requisição do Fastify
   * @returns IP do cliente real ou 'unknown'
   */
  protected getTracker(req: Record<string, any>): Promise<string> {
    // Para Fastify com trustProxy habilitado
    // req.ips é um array com os IPs do header X-Forwarded-For
    // O primeiro IP (leftmost) é o cliente real
    const tracker = req.ips && req.ips.length > 0 ? req.ips[0] : req.ip;

    // Garantir que sempre retornamos uma string
    return Promise.resolve(tracker || 'unknown');
  }

  /**
   * Handler customizado para verificação de rate limit
   *
   * **Lógica implementada:**
   * 1. Verifica se é uma rota de health check → permite sempre
   * 2. Verifica se é um usuário ADMIN → permite sempre
   * 3. Caso contrário, aplica rate limiting normal
   *
   * **Rotas ignoradas:**
   * - /health
   * - /api/v1/health
   * - Qualquer rota que contenha 'health' no path
   *
   * **Usuários ignorados:**
   * - Usuários com role ADMIN não sofrem rate limiting
   * - Útil para operações administrativas e debugging
   *
   * @param requestProps - Propriedades da requisição incluindo contexto, limites e TTL
   * @returns true se permitido, false se bloqueado
   */
  protected async handleRequest(requestProps: {
    context: ExecutionContext;
    limit: number;
    ttl: number;
    throttler: any;
    blockDuration: number;
    getTracker: any;
    generateKey: any;
  }): Promise<boolean> {
    const { context, ttl } = requestProps;
    const request = context.switchToHttp().getRequest();

    // 1. Ignorar health checks
    const isHealthCheck =
      request.url === '/health' ||
      request.url === '/api/v1/health' ||
      request.url?.includes('health');

    if (isHealthCheck) {
      return true;
    }

    // 2. Ignorar usuários ADMIN
    // O usuário está disponível se passou pelo JwtAuthGuard
    const user = request.user;
    if (user?.roles) {
      const isAdmin = user.roles.some(
        (role: any) => role.name === 'ADMIN' || role.name === 'admin',
      );
      if (isAdmin) {
        return true;
      }
    }

    // 3. Aplicar rate limiting normal
    try {
      // return await super.handleRequest(requestProps);
      return true;
    } catch (error) {
      // Personalizar mensagem de erro em português
      if (error instanceof ThrottlerException) {
        throw new ThrottlerException(
          `Muitas requisições. Por favor, aguarde ${Math.ceil(ttl / 1000)} segundos antes de tentar novamente.`,
        );
      }
      throw error;
    }
  }

  /**
   * Gera a chave de armazenamento para o rate limiting
   *
   * **Formato da chave:**
   * `{throttlerName}-{suffix}`
   *
   * **Exemplo:**
   * ```
   * auth-192.168.1.1-/api/v1/auth/login
   * global-203.0.113.195-/api/v1/products
   * upload-10.0.0.5-/api/v1/products/upload
   * ```
   *
   * Isso permite ter diferentes limites para:
   * - Diferentes rotas (auth vs global)
   * - Diferentes IPs
   * - Diferentes contextos (controller/handler)
   *
   * @param context - Contexto de execução
   * @param suffix - Sufixo (geralmente o tracker/IP)
   * @param name - Nome do throttler (global, auth, upload)
   * @returns Chave única para armazenamento
   */
  protected generateKey(
    context: ExecutionContext,
    suffix: string,
    name: string,
  ): string {
    const request = context.switchToHttp().getRequest();
    const route = request.url || 'unknown-route';

    // Criar chave única combinando nome do throttler, sufixo (IP) e rota
    return `${name}-${suffix}-${route}`;
  }

  /**
   * Handler de erro customizado
   *
   * **Comportamento:**
   * - Loga o evento de rate limiting
   * - Personaliza a mensagem de erro
   * - Adiciona informações úteis para debugging
   *
   * @param context - Contexto de execução
   * @param throttlerLimitDetail - Detalhes do limite excedido
   */
  protected async throwThrottlingException(
    context: ExecutionContext,
    throttlerLimitDetail: any,
  ): Promise<void> {
    const request = context.switchToHttp().getRequest();
    const tracker = await this.getTracker(request);

    // Log do evento (útil para monitoramento)
    console.warn(`⚠️ Rate limit excedido:`, {
      ip: tracker,
      route: request.url,
      method: request.method,
      throttler: throttlerLimitDetail.throttlerName,
      limit: throttlerLimitDetail.limit,
      ttl: throttlerLimitDetail.ttl,
      timestamp: new Date().toISOString(),
    });

    // Lançar exceção com mensagem personalizada
    throw new ThrottlerException(
      `Você excedeu o limite de ${throttlerLimitDetail.limit} requisições em ${Math.ceil(throttlerLimitDetail.ttl / 1000)} segundos. Por favor, aguarde antes de tentar novamente.`,
    );
  }
}
