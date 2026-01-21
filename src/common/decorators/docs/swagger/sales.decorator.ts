import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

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
      status: 201,
      description: 'Venda realizada com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos ou estoque insuficiente.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cliente, produto ou caixa não encontrado.',
    }),
    ApiResponse({
      status: 401,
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
      status: 200,
      description: 'Lista de vendas retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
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
      status: 200,
      description: 'Venda encontrada com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Venda não encontrada.',
    }),
    ApiResponse({
      status: 401,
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
      status: 200,
      description: 'Dados do comprovante gerados com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Venda não encontrada.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}
