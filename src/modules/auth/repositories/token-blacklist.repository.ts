import { Injectable } from '@nestjs/common';
import { TokenBlacklist } from '@prisma/client';
import { PrismaService } from '../../../common/prisma/prisma.service';

/**
 * Repository para gerenciamento de tokens na blacklist
 * Segue Repository Pattern e Single Responsibility Principle
 *
 * Responsabilidades:
 * - Adicionar tokens à blacklist
 * - Verificar se token está blacklisted
 * - Limpar tokens expirados (cleanup)
 * - Revogar todos os tokens de um usuário
 */
@Injectable()
export class TokenBlacklistRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Adiciona um token à blacklist
   *
   * @param token JWT token a ser invalidado
   * @param userId ID do usuário dono do token
   * @param expiresAt Data de expiração do token
   * @param reason Motivo da invalidação (logout, security, etc)
   * @returns Token blacklist criado
   */
  addToBlacklist(
    token: string,
    userId: bigint,
    expiresAt: Date,
    reason?: string,
  ): Promise<TokenBlacklist> {
    return this.prisma.tokenBlacklist.create({
      data: {
        token,
        userId,
        expiresAt,
        reason: reason || 'logout',
      },
    });
  }

  /**
   * Verifica se um token está na blacklist
   *
   * @param token JWT token a ser verificado
   * @returns true se token está blacklisted, false caso contrário
   */
  async isBlacklisted(token: string): Promise<boolean> {
    const blacklistedToken = await this.prisma.tokenBlacklist.findUnique({
      where: { token },
      select: { id: true },
    });

    return !!blacklistedToken;
  }

  /**
   * Remove tokens expirados da blacklist (cleanup)
   * Deve ser executado periodicamente para evitar crescimento da tabela
   *
   * @returns Número de tokens removidos
   */
  async cleanupExpiredTokens(): Promise<number> {
    const result = await this.prisma.tokenBlacklist.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(), // Menor que data atual (expirados)
        },
      },
    });

    return result.count;
  }

  /**
   * Revoga todos os tokens de um usuário específico
   * Útil para forçar logout de todas as sessões
   *
   * @param userId ID do usuário
   * @returns Número de tokens revogados
   */
  async revokeAllUserTokens(userId: bigint): Promise<number> {
    const result = await this.prisma.tokenBlacklist.deleteMany({
      where: { userId },
    });

    return result.count;
  }

  /**
   * Conta tokens ativos na blacklist
   * Útil para monitoramento e métricas
   *
   * @returns Número de tokens ativos na blacklist
   */
  countActiveTokens(): Promise<number> {
    return this.prisma.tokenBlacklist.count({
      where: {
        expiresAt: {
          gte: new Date(), // Maior ou igual que data atual (não expirados)
        },
      },
    });
  }

  /**
   * Busca todos os tokens de um usuário na blacklist
   *
   * @param userId ID do usuário
   * @returns Lista de tokens blacklisted do usuário
   */
  findByUserId(userId: bigint): Promise<TokenBlacklist[]> {
    return this.prisma.tokenBlacklist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
