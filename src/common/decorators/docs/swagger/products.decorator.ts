import { applyDecorators, HttpStatus } from '@nestjs/common';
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
      status: HttpStatus.CREATED,
      description: 'Produto cadastrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Produto com código interno ou nome já existente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Lista de produtos retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Produto encontrado com sucesso.',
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
      status: HttpStatus.OK,
      description: 'Produto atualizado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Produto não encontrado.',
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
      status: HttpStatus.NO_CONTENT,
      description: 'Produto removido com sucesso.',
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
