import { applyDecorators } from '@nestjs/common';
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
      status: 201,
      description: 'Caixa aberto com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 409,
      description: 'Já existe uma sessão de caixa aberta para este usuário.',
    }),
    ApiResponse({
      status: 401,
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
      status: 200,
      description: 'Caixa fechado com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Sessão de caixa não encontrada.',
    }),
    ApiResponse({
      status: 400,
      description: 'Sessão de caixa já está fechada.',
    }),
    ApiResponse({
      status: 401,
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
      status: 200,
      description: 'Sessão de caixa encontrada com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Sessão de caixa não encontrada.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}
