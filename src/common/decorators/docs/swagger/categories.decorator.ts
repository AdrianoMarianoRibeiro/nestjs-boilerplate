import { applyDecorators, HttpStatus } from '@nestjs/common';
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
      status: HttpStatus.CREATED,
      description: 'Categoria criada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Categoria já existente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Lista de categorias retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Categoria encontrada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiGetAllCategories() {
  return applyDecorators(
    ApiTags('Category'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todas as categorias',
      description: 'Retorna uma lista de todas as categorias cadastradas.',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de categorias retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Categoria atualizada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.NO_CONTENT,
      description: 'Categoria removida com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
