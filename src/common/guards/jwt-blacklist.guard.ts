import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FastifyRequest } from 'fastify';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { CustomException } from '../exceptions/custom.exception';
import { TokenBlacklistRepository } from '../../modules/auth/repositories/token-blacklist.repository';

/**
 * Guard que verifica se o token JWT está na blacklist (revogado).
 *
 * Este guard deve ser executado APÓS o JwtAuthGuard, que valida a assinatura do token.
 *
 * Ordem de execução dos Guards:
 * 1. JwtAuthGuard (verifica assinatura JWT)
 * 2. JwtBlacklistGuard (verifica se está revogado) ⬅️ ESTE
 * 3. RolesGuard (verifica permissões)
 *
 * Responsabilidades (SRP):
 * - Extrair token do header Authorization
 * - Verificar se o token está na blacklist
 * - Bloquear acesso se o token foi revogado
 * - Permitir acesso se o token é válido
 */
@Injectable()
export class JwtBlacklistGuard implements CanActivate {
  constructor(
    private readonly tokenBlacklistRepository: TokenBlacklistRepository,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Permitir acesso para rotas públicas (sem autenticação)
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Extrair o request do contexto (Fastify)
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const authorization = request.headers.authorization;

    // Se não houver header Authorization, deixar o JwtAuthGuard tratar
    if (!authorization) {
      return true; // JwtAuthGuard vai lançar erro apropriado
    }

    // Extrair o token (remover o prefixo 'Bearer ')
    const token = authorization.replace(/^Bearer\s+/i, '').trim();

    if (!token) {
      return true; // JwtAuthGuard vai lançar erro apropriado
    }

    // Verificar se o token está na blacklist
    const isBlacklisted =
      await this.tokenBlacklistRepository.isBlacklisted(token);

    if (isBlacklisted) {
      throw new CustomException({
        message: 'Token revogado',
        statusCode: HttpStatus.UNAUTHORIZED,
        data: 'Este token foi revogado e não pode mais ser utilizado. Por favor, faça login novamente.',
      });
    }

    // Token válido e não revogado - permitir acesso
    return true;
  }
}
