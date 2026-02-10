import { IsOptional } from 'class-validator';

/**
 * DTO para o endpoint de logout.
 *
 * Este DTO é vazio/opcional porque o logout não requer dados no body.
 * Todas as informações necessárias são obtidas de:
 * - Header Authorization (token JWT)
 * - @AuthUser decorator (usuário autenticado)
 *
 * O DTO existe apenas para evitar erro 400 do Fastify quando
 * o cliente envia Content-Type: application/json sem body.
 */
export class LogoutDto {
  /**
   * Campo opcional para evitar erro de body vazio.
   * O cliente pode enviar {} ou não enviar body algum.
   */
  @IsOptional()
  _?: any;
}
