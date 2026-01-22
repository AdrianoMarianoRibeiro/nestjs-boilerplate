import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserDto, UserRole } from 'src/modules/users/dto/create-user.dto';

export function ApiCreateUser() {
  return applyDecorators(
    ApiTags('User'),
    ApiBearerAuth('bearer'),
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
    ApiTags('User'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todos os usuários',
      description: `
        Lista todos os usuários cadastrados no sistema com paginação.
        
        **Parâmetros de Query:**
        - page: Número da página (mínimo: 1, padrão: 1)
        - limit: Quantidade de itens por página (mínimo: 1, máximo: 100, padrão: 10)
        
        **Retorno:**
        - statusCode: Código de status HTTP (200)
        - message: Mensagem descritiva
        - data.items: Array de usuários
        - data.meta: Metadados de paginação (total, page, limit, totalPages, hasNextPage, hasPreviousPage)
        - data._links: Links HATEOAS para navegação
      `,
    }),
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      description: 'Número da página',
      example: 1,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      description: 'Quantidade de itens por página',
      example: 10,
    }),
    ApiResponse({
      status: 200,
      description: '## Retorna os dados dos usuários em paginação.',
    }),
    ApiResponse({
      status: 400,
      description: 'Parâmetros de paginação inválidos.',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindUserByUuid() {
  return applyDecorators(
    ApiTags('User'),
    ApiBearerAuth('bearer'),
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
    ApiTags('User'),
    ApiBearerAuth('bearer'),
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
    ApiTags('User'),
    ApiBearerAuth('bearer'),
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

export function ApiToggleUserActiveStatus() {
  return applyDecorators(
    ApiTags('User'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Alternar status ativo do usuário',
      description:
        'Ativa ou desativa um usuário com base no status atual (isActive).',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do usuário',
      type: 'string',
      example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    ApiResponse({
      status: 200,
      description: 'Status do usuário atualizado com sucesso.',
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
