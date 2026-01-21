import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiCreateCustomer() {
  return applyDecorators(
    ApiTags('Customer'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Cadastrar um novo cliente',
      description: 'Cria um novo registro de cliente no sistema.',
    }),
    ApiResponse({
      status: 201,
      description: 'Cliente cadastrado com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 409,
      description: 'CPF/CNPJ ou e-mail já cadastrado.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindAllCustomers() {
  return applyDecorators(
    ApiTags('Customer'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todos os clientes',
      description: 'Retorna uma lista de todos os clientes cadastrados.',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de clientes retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindCustomerByUuid() {
  return applyDecorators(
    ApiTags('Customer'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar cliente por UUID',
      description:
        'Retorna os detalhes de um cliente específico através do seu UUID.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Cliente encontrado com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cliente não encontrado.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiUpdateCustomer() {
  return applyDecorators(
    ApiTags('Customer'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Atualizar dados de um cliente',
      description: 'Atualiza as informações de um cliente existente.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente a ser atualizado',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Cliente atualizado com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cliente não encontrado.',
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

export function ApiDeleteCustomer() {
  return applyDecorators(
    ApiTags('Customer'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Remover um cliente',
      description:
        'Realiza a remoção lógica (soft delete) de um cliente do sistema.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente a ser removido',
      type: 'string',
    }),
    ApiResponse({
      status: 204,
      description: 'Cliente removido com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Cliente não encontrado.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}
