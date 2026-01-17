import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserDto, UserRole } from 'src/modules/users/dto/create-user.dto';

export function ApiCreateUser() {
  return applyDecorators(
    ApiTags('Usuários'),
    ApiOperation({
      summary: 'Criar um novo usuário',
      description: 'Cria um novo usuário no sistema com o papel especificado.',
    }),
    ApiBody({
      type: CreateUserDto,
      description: 'Dados do novo usuário',
      examples: {
        body: {
          value: {
            name: 'admin',
            login: 'admin',
            password: 'password123',
            role: UserRole.OPERATOR,
          },
        },
      },
    }),
    ApiResponse({
      status: 201,
      description: 'Usuário criado com sucesso.',
    }),
    ApiResponse({
      status: 400,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: 409,
      description: 'Usuário ou login já existente.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindAllUsers() {
  return applyDecorators(
    ApiTags('Usuários'),
    ApiOperation({
      summary: 'Listar todos os usuários',
      description: 'Retorna uma lista de todos os usuários ativos no sistema.',
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de usuários retornada com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindUserByUuid() {
  return applyDecorators(
    ApiTags('Usuários'),
    ApiOperation({
      summary: 'Buscar usuário por UUID',
      description:
        'Retorna os detalhes de um usuário específico através do seu UUID.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do usuário',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Usuário encontrado com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Usuário não encontrado.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiUpdateUser() {
  return applyDecorators(
    ApiTags('Usuários'),
    ApiOperation({
      summary: 'Atualizar um usuário',
      description: 'Atualiza os dados de um usuário existente no sistema.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do usuário a ser atualizado',
      type: 'string',
    }),
    ApiResponse({
      status: 200,
      description: 'Usuário atualizado com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Usuário não encontrado.',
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

export function ApiDeleteUser() {
  return applyDecorators(
    ApiTags('Usuários'),
    ApiOperation({
      summary: 'Remover um usuário',
      description:
        'Realiza a remoção lógica (soft delete) de um usuário do sistema.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do usuário a ser removido',
      type: 'string',
    }),
    ApiResponse({
      status: 204,
      description: 'Usuário removido com sucesso.',
    }),
    ApiResponse({
      status: 404,
      description: 'Usuário não encontrado.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}
