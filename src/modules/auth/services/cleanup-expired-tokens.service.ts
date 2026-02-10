import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TokenBlacklistRepository } from '../repositories/token-blacklist.repository';

/**
 * Serviço responsável por executar limpeza automática de tokens expirados da blacklist.
 *
 * Responsabilidades (SRP):
 * - Executar cleanup periódico de tokens expirados
 * - Logar resultado da limpeza para monitoramento
 * - Evitar crescimento infinito da tabela tokens_blacklist
 * - Melhorar performance das queries (menos registros = queries mais rápidas)
 *
 * Estratégia:
 * - Executa automaticamente todos os dias às 3h da manhã
 * - Remove apenas tokens que já expiraram (não são mais úteis)
 * - Registra quantidade de tokens removidos para auditoria
 *
 * Configuração do Cron:
 * - Por padrão: EVERY_DAY_AT_3AM (03:00:00)
 * - Pode ser customizado via variável de ambiente se necessário
 *
 * Observações:
 * - Tokens não expirados são mantidos (ainda precisam ser verificados)
 * - A limpeza é segura - remove apenas registros desnecessários
 * - Logs ajudam a monitorar o crescimento da blacklist
 */
@Injectable()
export class CleanupExpiredTokensService {
  private readonly logger = new Logger(CleanupExpiredTokensService.name);

  constructor(
    private readonly tokenBlacklistRepository: TokenBlacklistRepository,
  ) {}

  /**
   * Executa limpeza automática de tokens expirados.
   *
   * Cron: Todos os dias às 3h da manhã (horário de menor tráfego)
   *
   * Por que 3h da manhã?
   * - Horário de menor uso da aplicação
   * - Não impacta performance durante horário comercial
   * - Permite análise de logs antes do início do expediente
   */
  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async handleCleanup() {
    this.logger.log('🧹 Iniciando limpeza de tokens expirados da blacklist...');

    try {
      const startTime = Date.now();

      // Executar cleanup
      const deletedCount =
        await this.tokenBlacklistRepository.cleanupExpiredTokens();

      const duration = Date.now() - startTime;

      // Log de sucesso com métricas
      this.logger.log(
        `✅ Limpeza concluída: ${deletedCount} tokens expirados removidos (${duration}ms)`,
      );

      // Alerta se a quantidade for muito alta (possível problema)
      if (deletedCount > 10000) {
        this.logger.warn(
          `⚠️ Quantidade alta de tokens removidos (${deletedCount}). Considere aumentar a frequência do cleanup.`,
        );
      }

      // Log de métricas atuais
      const activeTokens =
        await this.tokenBlacklistRepository.countActiveTokens();
      this.logger.log(`📊 Tokens ativos na blacklist: ${activeTokens}`);
    } catch (error) {
      // Log de erro com contexto
      this.logger.error(
        '❌ Erro ao executar limpeza de tokens expirados',
        error instanceof Error ? error.stack : String(error),
      );

      // Não lançar erro - o cron deve continuar funcionando
      // O próximo cleanup tentará novamente
    }
  }

  /**
   * Método para executar limpeza manualmente (útil para testes e manutenção).
   *
   * Pode ser chamado via endpoint administrativo se necessário:
   * POST /api/v1/admin/cleanup-tokens (implementação futura)
   */
  async manualCleanup(): Promise<{
    deletedCount: number;
    activeTokens: number;
  }> {
    this.logger.log('🔧 Executando limpeza manual de tokens expirados...');

    const deletedCount =
      await this.tokenBlacklistRepository.cleanupExpiredTokens();
    const activeTokens =
      await this.tokenBlacklistRepository.countActiveTokens();

    this.logger.log(
      `✅ Limpeza manual concluída: ${deletedCount} tokens removidos, ${activeTokens} ativos`,
    );

    return { deletedCount, activeTokens };
  }
}
