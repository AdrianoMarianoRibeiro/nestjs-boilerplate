import { applyDecorators, HttpStatus } from '@nestjs/common';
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
      status: HttpStatus.CREATED,
      description: 'Movimentação registrada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Produto não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Lista de movimentações retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Movimentação encontrada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Movimentação não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Lista de movimentações por produto retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
