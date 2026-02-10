import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { TokenBlacklistRepository } from '../repositories/token-blacklist.repository';
import { LogoutResult } from '../interfaces/logout-result.interface';

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly tokenBlacklistRepository: TokenBlacklistRepository,
  ) {}

  async execute(token: string, userId: bigint): Promise<LogoutResult> {
    // Validar se o token foi fornecido
    if (!token) {
      throw new CustomException({
        message: 'Token não fornecido',
        statusCode: HttpStatus.UNAUTHORIZED,
        data: 'É necessário fornecer um token válido no header Authorization',
      });
    }

    try {
      // Decodificar o token para obter informações (incluindo exp)
      const decoded = this.jwtService.decode(token);

      if (!decoded || !decoded.exp) {
        throw new CustomException({
          message: 'Token inválido',
          statusCode: HttpStatus.UNAUTHORIZED,
          data: 'O token fornecido não é válido ou está malformado',
        });
      }

      // Converter timestamp Unix para Date
      const expiresAt = new Date(decoded.exp * 1000);

      // Verificar se o token já expirou
      if (expiresAt < new Date()) {
        throw new CustomException({
          message: 'Token já expirado',
          statusCode: HttpStatus.UNAUTHORIZED,
          data: 'O token fornecido já está expirado',
        });
      }

      // Verificar se o token já está na blacklist
      const isAlreadyBlacklisted =
        await this.tokenBlacklistRepository.isBlacklisted(token);

      if (isAlreadyBlacklisted) {
        throw new CustomException({
          message: 'Token já foi revogado',
          statusCode: HttpStatus.UNAUTHORIZED,
          data: 'Este token já foi invalidado anteriormente',
        });
      }

      // Adicionar token à blacklist
      await this.tokenBlacklistRepository.addToBlacklist(
        token,
        userId,
        expiresAt,
        'logout',
      );

      // Buscar informações do usuário (do token decodificado)
      const loggedOutAt = new Date();

      return {
        message: 'Logout realizado com sucesso',
        loggedOutAt,
        tokenExpiry: expiresAt,
      };
    } catch (error) {
      // Se for uma CustomException, relançar
      if (error instanceof CustomException) {
        throw error;
      }

      // Tratar erros de JWT
      throw new CustomException({
        message: 'Erro ao processar logout',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: 'Ocorreu um erro ao processar o logout. Por favor, tente novamente.',
      });
    }
  }
}
