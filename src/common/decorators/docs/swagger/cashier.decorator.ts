import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiOpenCashier() {
  return applyDecorators(
    ApiTags('Cashier'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Abrir o caixa',
      description:
        'Inicia uma nova sessão de caixa com um valor inicial. Apenas um caixa pode estar aberto por usuário.',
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
        'Encerra a sessão de caixa atual, registrando o valor final.',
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

export function ApiFindAllCashierSessions() {
  return applyDecorators(
    ApiTags('Cashier'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todas as sessões de caixa',
      description:
        'Retorna uma lista paginada de todas as sessões de caixa (abertas e fechadas).',
    }),
    ApiQuery({
      name: 'page',
      required: false,
      description: 'Número da página (padrão: 1)',
      type: Number,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Quantidade de itens por página (padrão: 10)',
      type: Number,
    }),
    ApiQuery({
      name: 'search',
      required: false,
      description: 'Termo de busca (pesquisa por UUID ou status)',
      type: String,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de sessões retornada com sucesso.',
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

export function ApiCashierSessionSummary() {
  return applyDecorators(
    ApiTags('Cashier'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Resumo da sessão de caixa',
      description:
        'Retorna o resumo financeiro da sessão de caixa: total de vendas, totais por forma de pagamento, saldo esperado e diferença.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da sessão de caixa',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Resumo da sessão retornado com sucesso.',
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
