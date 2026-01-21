import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiCreateProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Cadastrar um novo produto',
      description: 'Cria um novo produto no catálogo do sistema.',
    }),
    ApiResponse({
      status: 201,
      description: 'Produto cadastrado com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 409,
      description: 'Produto com código interno ou nome já existente.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindAllProducts() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todos os produtos',
      description: 'Retorna uma lista de todos os produtos cadastrados.',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de produtos retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindProductByUuid() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar produto por UUID',
      description:
        'Retorna os detalhes de um produto específico através do seu UUID.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Produto encontrado com sucesso.',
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

export function ApiUpdateProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Atualizar dados de um produto',
      description: 'Atualiza as informações de um produto existente.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto a ser atualizado',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Produto atualizado com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Produto não encontrado.',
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

export function ApiDeleteProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Remover um produto',
      description: 'Realiza a remoção lógica (soft delete) de um produto.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto a ser removido',
      type: 'string',
    }),
    ApiResponse({
      status: 204,
      description: 'Produto removido com sucesso.',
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
