import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiFindPaymentMethods() {
  return applyDecorators(
    ApiTags('Sale'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar métodos de pagamento',
      description:
        'Retorna a lista de métodos de pagamento suportados pelo sistema (ex: Dinheiro, PIX, Cartões, etc).',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de métodos de pagamento retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiExecuteSale() {
  return applyDecorators(
    ApiTags('Sale'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Executar uma nova venda',
      description:
        'Registra uma nova venda no sistema, baixando o estoque e abrindo pagamentos.',
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Venda realizada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos ou estoque insuficiente.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente, produto ou caixa não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindAllSales() {
  return applyDecorators(
    ApiTags('Sale'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todas as vendas',
      description: 'Retorna uma lista de todas as vendas realizadas.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de vendas retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindSaleByUuid() {
  return applyDecorators(
    ApiTags('Sale'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar venda por UUID',
      description:
        'Retorna os detalhes de uma venda específica através do seu UUID.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da venda',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Venda encontrada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Venda não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiGenerateReceipt() {
  return applyDecorators(
    ApiTags('Sale'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Gerar comprovante de venda',
      description:
        'Retorna os dados formatados para a impressão do comprovante de venda.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da venda para gerar o comprovante',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Dados do comprovante gerados com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Venda não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

/**
 * Documenta DELETE /sales/:uuid
 *
 * Cancela uma venda existente. A venda é marcada como CANCELADA (soft delete).
 * Disponível para ADMIN e OPERATOR.
 *
 * Parâmetros de rota:
 * - uuid: UUID da venda a ser cancelada
 *
 * Erros possíveis:
 * - 400 Bad Request: Venda já está cancelada
 * - 401 Unauthorized: Token JWT ausente ou inválido
 * - 403 Forbidden: Usuário sem permissão
 * - 404 Not Found: Venda não encontrada
 */
export function ApiCancelSale() {
  return applyDecorators(
    ApiTags('Sale'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Cancelar venda',
      description:
        'Cancela uma venda existente. O status da venda é alterado para CANCELED (soft delete). ' +
        'A operação registra o cancelamento no log de auditoria do dashboard.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da venda a ser cancelada',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Venda cancelada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Venda já está cancelada.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Venda não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário sem permissão.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
