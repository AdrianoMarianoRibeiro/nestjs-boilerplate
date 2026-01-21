import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiRegisterStockMovement() {
  return applyDecorators(
    ApiTags('Stock'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Registrar movimentação de estoque',
      description: 'Registra uma entrada ou saída de produto no estoque.',
    }),
    ApiResponse({
      status: 201,
      description: 'Movimentação registrada com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 404,
      description: 'Produto não encontrado.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindAllStockMovements() {
  return applyDecorators(
    ApiTags('Stock'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todas as movimentações de estoque',
      description:
        'Retorna um histórico de todas as movimentações de estoque realizadas.',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de movimentações retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindStockMovementByUuid() {
  return applyDecorators(
    ApiTags('Stock'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar movimentação de estoque por UUID',
      description: 'Retorna os detalhes de uma movimentação específica.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da movimentação',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Movimentação encontrada com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Movimentação não encontrada.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindStockMovementsByProduct() {
  return applyDecorators(
    ApiTags('Stock'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar movimentações por produto',
      description:
        'Retorna o histórico de movimentações de um produto específico.',
    }),
    ApiParam({
      name: 'productUuid',
      description: 'UUID do produto para buscar movimentações',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de movimentações por produto retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}
