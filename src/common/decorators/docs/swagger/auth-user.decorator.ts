import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { LoginDto } from 'src/modules/auth/dto/login.dto';
import { RefreshTokenDto } from 'src/modules/auth/dto/refresh-token.dto';

/**
 * Decorator Swagger para documentar endpoints que requerem autenticação.
 *
 * Este decorator adiciona:
 * - Esquema de autenticação Bearer Token ao Swagger
 * - Respostas de erro 401 (Não autenticado)
 * - Respostas de erro 403 (Sem permissão)
 *
 * **Como usar:**
 * Aplique este decorator em endpoints que utilizam o decorator @AuthUser()
 * para obter o usuário autenticado com suas relações (roles, permissions, customerLicense).
 *
 * **Autenticação:**
 * - O endpoint requer um token JWT válido no header Authorization
 * - Formato: `Authorization: Bearer <token>`
 * - O token deve ser obtido através do endpoint POST /auth/login
 *
 * **Usuário Autenticado:**
 * O decorator @AuthUser() injeta automaticamente o usuário logado com:
 * - Dados básicos (uuid, name, login, customerLicenseId)
 * - Roles (perfis de acesso: ADMIN, OPERATOR)
 * - Permissions (permissões de cada role)
 * - CustomerLicense (licença do cliente associada)
 * - Licenses (licenças ativas do cliente)
 *
 * @example
 * // Uso em um endpoint
 * @ApiAuthUser()
 * @Get('profile')
 * async getProfile(@AuthUser() user: UserEntity) {
 *   return {
 *     name: user.name,
 *     roles: user.roles?.map(role => role.name),
 *     customerLicense: user.customerLicense?.name,
 *   };
 * }
 *
 * @returns Decorators do Swagger combinados
 */
export function ApiLogin() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiOperation({
      summary: 'Realizar login do usuário',
      description:
        'Gera um token de acesso (JWT) para o usuário se as credenciais forem válidas.',
    }),
    ApiBody({
      type: LoginDto,
      description: 'Credenciais de login (ID de usuário e senha)',
      examples: {
        body: {
          value: {
            login: 'admin',
            password: 'password123',
          },
        },
      },
    }),
    ApiResponse({
      status: 200,
      description:
        '## Login realizado com sucesso. Retorna os dados do usuário e os tokens.',
      examples: {
        body: {
          summary: 'Login realizado com sucesso',
          value: {
            statusCode: 200,
            message: 'Operação realizada com sucesso!',
            data: {
              user: {
                id: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
                name: 'Global Administrator',
                expiresAt: '2027-01-15T12:48:23.582Z',
              },
              menu: {
                cashier: true,
                administrativeArea: true,
              },
              accessToken:
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJsb2dpbiI6ImFkbWluIiwic3ViIjoiMDE5YmMxNDUtNGYxMy03MjkxLWJlZGQtNWRkM2JiYWZjMjllIiwicm9sZXMiOlsiQURNSU4iXSwiaWF0IjoxNzY4NjcxMTE0LCJleHAiOjE3Njg2NzQ3MTR9.hTfEYnSFduXy-Pq3xk_8rNQy8wvovC_v2CTUitzoDxY',
              refreshToken:
                'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJsb2dpbiI6ImFkbWluIiwic3ViIjoiMDE5YmMxNDUtNGYxMy03MjkxLWJlZGQtNWRkM2JiYWZjMjllIiwicm9sZXMiOlsiQURNSU4iXSwiaWF0IjoxNzY4NjcxMTE0LCJleHAiOjE3NjkyNzU5MTR9.Kea9pXPQfsU67FMWijBZrFt-jaVIYCiWT8I-TpqGjnQ',
              _links: {
                logout: {
                  type: 'POST',
                  href: 'http://localhost:3335/api/v1/auth/logout',
                  description: 'Fazer logout',
                },
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 422,
      description: '## Dados inválidos.',
      examples: {
        body: {
          summary: 'Dados inválidos',
          value: {
            statusCode: 422,
            message: 'Atenção!',
            data: {
              login: 'O login é obrigatório',
              password: 'A senha é obrigatória',
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 401,
      description: '## Credenciais inválidas ou não autorizadas.',
      examples: {
        body: {
          summary: 'Credenciais inválidas',
          value: {
            statusCode: 401,
            message: 'Atenção!',
            data: 'Credenciais inválidas',
          },
        },
      },
    }),
    ApiResponse({
      status: 403,
      description: '## Conta bloqueada ou sem permissões necessárias.',
      examples: {
        body: {
          summary: 'Dados inválidos',
          value: {
            statusCode: 403,
            message: 'Atenção!',
            data: 'Sua licença expirou ou não é válida para este usuário. Por favor, ative uma nova licença.',
          },
        },
      },
    }),
  );
}

export function ApiAuthUser() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiBearerAuth(),
    ApiResponse({
      status: 401,
      description: `
        **Não autenticado.**
        
        Este erro ocorre quando:
        - O token JWT não foi fornecido no header Authorization
        - O token JWT está expirado
        - O token JWT é inválido
        - O usuário associado ao token não existe mais no sistema
        
        **Solução:**
        - Realize o login através do endpoint POST /auth/login para obter um novo token
        - Certifique-se de enviar o token no formato: Authorization: Bearer <token>
        - Se o token expirou, use o endpoint POST /auth/refresh com o refreshToken
      `,
      schema: {
        example: {
          message: 'Atenção!',
          statusCode: 401,
          data: 'Usuário não autenticado. Por favor, faça login para acessar este recurso.',
        },
      },
    }),
    ApiResponse({
      status: 403,
      description: `
        **Acesso negado.**
        
        Este erro ocorre quando:
        - O usuário está autenticado mas não possui a role necessária
        - O usuário não tem permissão para acessar este recurso
        - A licença do cliente está expirada ou inativa
        
        **Roles disponíveis:**
        - ADMIN: Acesso completo ao sistema
        - OPERATOR: Acesso às operações do dia a dia (vendas, estoque, clientes)
        
        **Solução:**
        - Verifique se seu usuário possui a role necessária
        - Entre em contato com um administrador para solicitar as permissões adequadas
        - Verifique se a licença do seu cliente está ativa e válida
      `,
      schema: {
        example: {
          message: 'Atenção!',
          statusCode: 403,
          data: 'Você não tem permissão para acessar este recurso.',
        },
      },
    }),
  );
}

export function ApiRefreshToken() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiOperation({
      summary: 'Atualizar token de acesso',
      description:
        'Gera um novo token de acesso utilizando um token de atualização (refresh token) válido.',
    }),
    ApiBody({
      type: RefreshTokenDto,
      description: 'Token de atualização para gerar um novo token de acesso',
    }),
    ApiResponse({
      status: 200,
      description: 'Token atualizado com sucesso.',
    }),
    ApiResponse({
      status: 401,
      description: 'Token de atualização inválido ou expirado.',
    }),
  );
}
