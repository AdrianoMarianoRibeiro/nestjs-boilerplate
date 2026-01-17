import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RefreshTokenDto } from '../../../../modules/auth/dto/refresh-token.dto';

export function ApiRefreshToken() {
  return applyDecorators(
    ApiTags('Autenticação'),
    ApiOperation({
      summary: 'Atualizar token de acesso',
      description:
        'Gera um novo token de acesso utilizando um token de atualização (refresh token) válido.',
    }),
    ApiBody({
      type: RefreshTokenDto,
      description: 'Token de atualização para gerar um novo token de acesso',
    }),
    ApiResponse({
      status: 200,
      description: 'Token atualizado com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Token de atualização inválido ou expirado.',
    }),
  );
}
