import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiProperty } from '@nestjs/swagger';

class HealthCheckResponse {
  @ApiProperty()
  status: string;

  @ApiProperty()
  timestamp: string;

  @ApiProperty({ required: false })
  uptime?: number;

  @ApiProperty({ required: false })
  memory?: object;

  @ApiProperty({ required: false })
  version?: string;

  @ApiProperty({ required: false })
  node?: string;

  @ApiProperty({ required: false })
  platform?: string;

  @ApiProperty({ required: false })
  arch?: string;
}

/**
 * Decorator para documentar endpoints de health check
 *
 * Este decorator documenta os endpoints de verificação de saúde da aplicação,
 * incluindo informações sobre status, tempo de atividade e recursos do sistema.
 *
 * @returns Decorator combinado com documentação Swagger
 *
 * @example
 * ```typescript
 * @Get()
 * @ApiHealthCheck()
 * async check() {
 *   return this.healthCheckService.check();
 * }
 * ```
 */
export const ApiHealthCheck = () => {
  return applyDecorators(
    ApiOperation({
      summary: 'Verificação de saúde da aplicação',
      description: `
        Endpoint para verificar o status de saúde da aplicação.
        
        **Funcionalidades:**
        - Verifica se a aplicação está rodando
        - Retorna informações do sistema (uptime, memória, versão)
        - Útil para monitoramento e load balancers
        
        **Códigos de Status:**
        - 200: Aplicação saudável
        - 503: Aplicação indisponível
      `,
    }),
    ApiResponse({
      status: 200,
      description: 'Aplicação está saudável',
      type: HealthCheckResponse,
      example: {
        status: 'ok',
        timestamp: '2024-02-09T19:30:00.000Z',
        uptime: 1234.567,
        memory: {
          rss: 47800320,
          heapTotal: 29356032,
          heapUsed: 23456789,
          external: 1234567,
          arrayBuffers: 123456,
        },
        version: '1.0.0',
        node: 'v18.19.0',
        platform: 'linux',
        arch: 'x64',
      },
    }),
    ApiResponse({
      status: 503,
      description: 'Aplicação indisponível',
      example: {
        statusCode: 503,
        message: 'Serviço temporariamente indisponível',
        error: 'Service Unavailable',
      },
    }),
  );
};
