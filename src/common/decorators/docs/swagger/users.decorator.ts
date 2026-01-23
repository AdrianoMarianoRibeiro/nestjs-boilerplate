import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateUserDto,
  UserRole,
} from '../../../../modules/users/dto/create-user.dto';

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
      status: HttpStatus.CREATED,
      description: 'Usuário criado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Usuário ou login já existente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: '## Retorna os dados dos usuários em paginação.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parâmetros de paginação inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Usuário encontrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuário não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Usuário atualizado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuário não encontrado.',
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
      status: HttpStatus.NO_CONTENT,
      description: 'Usuário removido com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuário não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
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
      status: HttpStatus.OK,
      description: 'Status do usuário atualizado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Usuário não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
