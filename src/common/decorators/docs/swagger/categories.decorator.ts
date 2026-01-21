import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiCreateCategory() {
  return applyDecorators(
    ApiTags('Category'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Criar uma nova categoria',
      description: 'Cria uma nova categoria para classificação de produtos.',
    }),
    ApiResponse({
      status: 201,
      description: 'Categoria criada com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 409,
      description: 'Categoria já existente.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindAllCategories() {
  return applyDecorators(
    ApiTags('Category'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todas as categorias',
      description: 'Retorna uma lista de todas as categorias cadastradas.',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de categorias retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindCategoryByUuid() {
  return applyDecorators(
    ApiTags('Category'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar categoria por UUID',
      description:
        'Retorna os detalhes de uma categoria específica através do seu UUID.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da categoria',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Categoria encontrada com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiUpdateCategory() {
  return applyDecorators(
    ApiTags('Category'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Atualizar uma categoria',
      description: 'Atualiza os dados de uma categoria existente.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da categoria a ser atualizada',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Categoria atualizada com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiDeleteCategory() {
  return applyDecorators(
    ApiTags('Category'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Remover uma categoria',
      description: 'Realiza a remoção lógica (soft delete) de uma categoria.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da categoria a ser removida',
      type: 'string',
    }),
    ApiResponse({
      status: 204,
      description: 'Categoria removida com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}
