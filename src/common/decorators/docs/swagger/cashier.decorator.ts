import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiOpenCashier() {
  return applyDecorators(
    ApiTags('Cashier'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Abrir o caixa',
      description: 'Inicia uma nova sessão de caixa com um valor inicial.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Caixa aberto com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Já existe uma sessão de caixa aberta para este usuário.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiCloseCashier() {
  return applyDecorators(
    ApiTags('Cashier'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Fechar o caixa',
      description:
        'Encerra a sessão de caixa atual, registrando o valor final e observações.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da sessão de caixa a ser fechada',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Caixa fechado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Sessão de caixa não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Sessão de caixa já está fechada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindCashierSessionByUuid() {
  return applyDecorators(
    ApiTags('Cashier'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar sessão de caixa por UUID',
      description: 'Retorna os detalhes de uma sessão de caixa específica.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da sessão de caixa',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Sessão de caixa encontrada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Sessão de caixa não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
