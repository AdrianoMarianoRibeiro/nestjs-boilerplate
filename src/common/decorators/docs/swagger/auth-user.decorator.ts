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
import { LogoutDto } from '../../../../modules/auth/dto/logout.dto';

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

/**
 * Decorator Swagger para documentar o endpoint de logout.
 *
 * Este decorator adiciona:
 * - Tag "Auth" para organização no Swagger
 * - Autenticação Bearer Token obrigatória
 * - Documentação de respostas (sucesso e erros)
 * - Exemplos de request e response
 *
 * **Como usar:**
 * Aplique este decorator no endpoint POST /auth/logout
 *
 * **Autenticação:**
 * - O endpoint requer um token JWT válido no header Authorization
 * - Formato: `Authorization: Bearer <token>`
 * - O token será invalidado após o logout (adicionado à blacklist)
 *
 * **Fluxo de Logout:**
 * 1. Cliente envia POST /auth/logout com token JWT no header
 * 2. Sistema valida o token (assinatura, expiração)
 * 3. Token é adicionado à blacklist (invalidação permanente)
 * 4. Cliente recebe confirmação de logout
 * 5. Token não pode mais ser utilizado (401 em requisições futuras)
 *
 * **Segurança:**
 * - Token revogado permanece inválido até sua data de expiração original
 * - Cleanup automático remove tokens expirados da blacklist (todo dia às 3h)
 * - Mesmo que o token seja roubado após logout, não poderá ser utilizado
 *
 * **Casos de Uso:**
 * - Logout manual do usuário
 * - Logout de segurança (token comprometido)
 * - Logout administrativo (revogar acesso de um usuário)
 *
 * @example
 * // Uso no controller
 * @ApiLogout()
 * @HttpCode(HttpStatus.OK)
 * @Post('logout')
 * async logout(
 *   @AuthUser() currentUser: UserEntity,
 *   @Headers('authorization') authorization: string,
 * ) {
 *   const token = authorization?.replace(/^Bearer\s+/i, '').trim();
 *   const result = await this.logoutUseCase.execute(token, currentUser.id);
 *   return AuthMapper.toLogoutResponse(result);
 * }
 *
 * @returns Decorators do Swagger combinados
 */
export function ApiLogout() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiBearerAuth(),
    ApiBody({
      type: LogoutDto,
      description:
        'Body opcional (pode ser vazio ou {}). O logout usa apenas o token do header Authorization.',
      required: false,
      examples: {
        empty: {
          summary: 'Body vazio (recomendado)',
          value: {},
        },
      },
    }),
    ApiOperation({
      summary: 'Realizar logout do usuário',
      description: `
        Invalida o token JWT atual, impedindo seu uso em requisições futuras.
        
        **Processo:**
        1. Token JWT é extraído do header Authorization
        2. Token é validado (assinatura, formato, expiração)
        3. Token é adicionado à blacklist no banco de dados
        4. Cliente recebe confirmação de logout
        
        **Importante:**
        - O token não poderá ser reutilizado após o logout
        - Mesmo que o token seja roubado, não será aceito pelo sistema
        - Para acessar recursos protegidos novamente, será necessário fazer login
        - Tokens expirados são removidos automaticamente da blacklist (cleanup diário)
        
        **Segurança:**
        - Proteção contra reutilização de tokens roubados
        - Auditoria completa de logouts no banco de dados
        - Invalidação permanente do token até sua expiração original
      `,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Logout realizado com sucesso. Token foi invalidado.',
      schema: {
        example: {
          statusCode: 200,
          message: 'Operação realizada com sucesso!',
          data: {
            message: 'Logout realizado com sucesso',
            user: {
              login: 'admin1',
              name: 'Administrator',
            },
            loggedOutAt: '2026-02-10T14:30:00.000Z',
            tokenExpiry: '2026-02-18T14:30:00.000Z',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: `
        **Token inválido ou não fornecido.**
        
        Este erro ocorre quando:
        - O token JWT não foi fornecido no header Authorization
        - O token JWT está malformado ou inválido
        - O token JWT já expirou
        - O token JWT já foi revogado anteriormente
        
        **Soluções:**
        - Certifique-se de enviar o token no formato: Authorization: Bearer <token>
        - Se o token expirou, não é necessário fazer logout (já é inválido)
        - Se já fez logout anteriormente, ignore este erro
      `,
      schema: {
        example: {
          statusCode: 401,
          message: 'Token inválido',
          data: 'O token fornecido não é válido ou está malformado',
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      description: `
        **Erro interno do servidor.**
        
        Este erro ocorre quando há um problema ao processar o logout.
        
        **Soluções:**
        - Tente novamente em alguns segundos
        - Se o erro persistir, contate o suporte
        - Verifique os logs do servidor para mais detalhes
      `,
      schema: {
        example: {
          statusCode: 500,
          message: 'Erro ao processar logout',
          data: 'Ocorreu um erro ao processar o logout. Por favor, tente novamente.',
        },
      },
    }),
  );
}
