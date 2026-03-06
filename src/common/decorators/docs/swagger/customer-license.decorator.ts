import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CreateCustomerLicenseDto } from '../../../../modules/customer-license/dto/create-customer-license.dto';
import { UpdateCustomerLicenseDto } from '../../../../modules/customer-license/dto/update-customer-license.dto';

export function ApiCreateCustomerLicense() {
  return applyDecorators(
    ApiTags('CustomerLicense'),
    ApiBearerAuth('bearer'),
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Criar novo cliente com licença',
      description:
        'Cria um novo cliente que poderá ter licenças associadas. O cliente representa uma empresa que terá usuários e licenças vinculadas.',
    }),
    ApiBody({
      type: CreateCustomerLicenseDto,
      description: 'Dados do cliente',
      examples: {
        body: {
          value: {
            name: 'Empresa XYZ Ltda',
            document: '12.345.678/0001-90',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: '## Cliente criado com sucesso.',
      examples: {
        body: {
          summary: 'Cliente criado com sucesso',
          value: {
            statusCode: HttpStatus.CREATED,
            message: 'Operação realizada com sucesso!',
            data: {
              uuid: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
              name: 'Empresa XYZ Ltda',
              document: '12.345.678/0001-90',
              createdAt: '2025-01-20T18:40:46.000Z',
              updatedAt: '2025-01-20T18:40:46.000Z',
              deletedAt: null,
              _links: {
                self: {
                  type: 'GET',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Visualizar cliente',
                },
                update: {
                  type: 'PUT',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Atualizar cliente',
                },
                delete: {
                  type: 'DELETE',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Deletar cliente',
                },
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: '## Dados inválidos.',
      examples: {
        body: {
          summary: 'Dados inválidos',
          value: {
            statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
            message: 'Atenção!',
            data: {
              name: 'O nome é obrigatório',
              document: 'O documento é obrigatório',
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: '## Token de autenticação inválido ou expirado.',
      examples: {
        body: {
          summary: 'Não autenticado',
          value: {
            statusCode: HttpStatus.UNAUTHORIZED,
            message: 'Atenção!',
            data: 'Token inválido ou expirado',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: '## Usuário sem permissão para realizar esta operação.',
      examples: {
        body: {
          summary: 'Acesso negado',
          value: {
            statusCode: HttpStatus.FORBIDDEN,
            message: 'Atenção!',
            data: 'Você não tem permissão para criar clientes',
          },
        },
      },
    }),
  );
}

export function ApiUpdateCustomerLicense() {
  return applyDecorators(
    ApiTags('CustomerLicense'),
    ApiBearerAuth('bearer'),
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Atualizar cliente',
      description:
        'Atualiza os dados de um cliente existente. Permite alterar nome e documento.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente',
      type: String,
      example: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
    }),
    ApiBody({
      type: UpdateCustomerLicenseDto,
      description: 'Dados do cliente para atualização',
      examples: {
        body: {
          value: {
            name: 'Empresa ABC Ltda',
            document: '98.765.432/0001-10',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: '## Cliente atualizado com sucesso.',
      examples: {
        body: {
          summary: 'Cliente atualizado com sucesso',
          value: {
            statusCode: HttpStatus.OK,
            message: 'Operação realizada com sucesso!',
            data: {
              uuid: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
              name: 'Empresa ABC Ltda',
              document: '98.765.432/0001-10',
              createdAt: '2025-01-20T18:40:46.000Z',
              updatedAt: '2025-01-20T18:45:00.000Z',
              deletedAt: null,
              _links: {
                self: {
                  type: 'GET',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Visualizar cliente',
                },
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: '## Cliente não encontrado.',
      examples: {
        body: {
          summary: 'Cliente não encontrado',
          value: {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Atenção!',
            data: 'Cliente não encontrado',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: '## Dados inválidos.',
      examples: {
        body: {
          summary: 'Dados inválidos',
          value: {
            statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
            message: 'Atenção!',
            data: {
              name: 'O nome deve ser uma string válida',
              document: 'O documento deve ser uma string válida',
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: '## Token de autenticação inválido ou expirado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: '## Usuário sem permissão para realizar esta operação.',
    }),
  );
}

export function ApiFindMyLicenses() {
  return applyDecorators(
    ApiTags('CustomerLicense'),
    ApiBearerAuth('bearer'),
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Listar minhas licenças de cliente',
      description:
        'Retorna as licenças de cliente às quais o usuário autenticado está vinculado. Útil para preencher o dropdown ao cadastrar um novo usuário (escolher em quais licenças incluí-lo).',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: '## Lista de licenças do usuário.',
      examples: {
        body: {
          summary: 'Licenças retornadas',
          value: {
            statusCode: HttpStatus.OK,
            message: 'Operação realizada com sucesso!',
            data: {
              items: [
                {
                  uuid: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  name: 'Empresa XYZ Ltda',
                  document: '12.345.678/0001-90',
                  createdAt: '2025-01-20T18:40:46.000Z',
                  updatedAt: '2025-01-20T18:40:46.000Z',
                  deletedAt: null,
                },
              ],
              _links: {},
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: '## Token de autenticação inválido ou expirado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: '## Usuário sem permissão.',
    }),
  );
}

export function ApiFindCustomerLicenseByUuid() {
  return applyDecorators(
    ApiTags('CustomerLicense'),
    ApiBearerAuth('bearer'),
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Buscar cliente por UUID',
      description: 'Retorna os dados completos de um cliente específico.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente',
      type: String,
      example: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: '## Cliente encontrado com sucesso.',
      examples: {
        body: {
          summary: 'Cliente encontrado',
          value: {
            statusCode: HttpStatus.OK,
            message: 'Operação realizada com sucesso!',
            data: {
              uuid: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
              name: 'Empresa XYZ Ltda',
              document: '12.345.678/0001-90',
              createdAt: '2025-01-20T18:40:46.000Z',
              updatedAt: '2025-01-20T18:40:46.000Z',
              deletedAt: null,
              _links: {
                self: {
                  type: 'GET',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Visualizar cliente',
                },
                update: {
                  type: 'PUT',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Atualizar cliente',
                },
                delete: {
                  type: 'DELETE',
                  href: '/customer-licenses/019bc145-4f13-7291-bedd-5dd3bbafc29e',
                  description: 'Deletar cliente',
                },
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: '## Cliente não encontrado.',
      examples: {
        body: {
          summary: 'Cliente não encontrado',
          value: {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Atenção!',
            data: 'Cliente não encontrado',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: '## Token de autenticação inválido ou expirado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: '## Usuário sem permissão para realizar esta operação.',
    }),
  );
}

export function ApiDeleteCustomerLicense() {
  return applyDecorators(
    ApiTags('CustomerLicense'),
    ApiBearerAuth('bearer'),
    ApiBearerAuth(),
    ApiOperation({
      summary: 'Deletar cliente',
      description:
        'Realiza soft delete de um cliente. O cliente não é removido do banco de dados, apenas marcado como deletado.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente',
      type: String,
      example: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: '## Cliente deletado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: '## Cliente não encontrado.',
      examples: {
        body: {
          summary: 'Cliente não encontrado',
          value: {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Atenção!',
            data: 'Cliente não encontrado',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: '## Token de autenticação inválido ou expirado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: '## Usuário sem permissão para realizar esta operação.',
    }),
  );
}
