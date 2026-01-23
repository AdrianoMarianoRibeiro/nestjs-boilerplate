import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { LoginDto } from '../../../../modules/auth/dto/login.dto';
import { RefreshTokenDto } from '../../../../modules/auth/dto/refresh-token.dto';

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
      status: HttpStatus.OK,
      description:
        '## Login realizado com sucesso. Retorna os dados do usuário e os tokens.',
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
              login: 'O login é obrigatório',
              password: 'A senha é obrigatória',
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: '## Credenciais inválidas ou não autorizadas.',
      examples: {
        body: {
          summary: 'Credenciais inválidas',
          value: {
            statusCode: HttpStatus.UNAUTHORIZED,
            message: 'Atenção!',
            data: 'Credenciais inválidas',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: '## Conta bloqueada ou sem permissões necessárias.',
      examples: {
        body: {
          summary: 'Dados inválidos',
          value: {
            statusCode: HttpStatus.FORBIDDEN,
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
      status: HttpStatus.UNAUTHORIZED,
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
          statusCode: HttpStatus.UNAUTHORIZED,
          data: 'Usuário não autenticado. Por favor, faça login para acessar este recurso.',
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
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
          statusCode: HttpStatus.FORBIDDEN,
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
      status: HttpStatus.OK,
      description: 'Token atualizado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token de atualização inválido ou expirado.',
    }),
  );
}
