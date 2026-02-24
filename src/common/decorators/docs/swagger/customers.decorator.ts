import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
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
      status: HttpStatus.CREATED,
      description: 'Cliente cadastrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'CPF/CNPJ ou e-mail já cadastrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Lista de clientes retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiSearchCustomers() {
  return applyDecorators(
    ApiTags('Customer'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar clientes por nome ou telefone',
      description:
        'Retorna uma lista de clientes que correspondem à busca (mínimo 3 caracteres). Ideal para autocompletar campos de busca.',
    }),
    ApiQuery({
      name: 'q',
      description: 'Termo de busca (nome ou telefone do cliente)',
      type: 'string',
      required: true,
      minLength: 3,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de clientes retornada com sucesso.',
      schema: {
        example: {
          statusCode: 200,
          message: 'Operação realizada com sucesso!',
          data: [
            {
              uuid: '019c7883-0c14-790d-a1db-e2215c1d8c11',
              name: 'Cliente 50 for Admin 2',
              phone: '119999999250',
            },
          ],
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'A busca deve conter pelo menos 3 caracteres.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Cliente encontrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Cliente atualizado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente não encontrado.',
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
      status: HttpStatus.NO_CONTENT,
      description: 'Cliente removido com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
