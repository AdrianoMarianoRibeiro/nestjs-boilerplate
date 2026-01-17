import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LoginDto } from '../../../../modules/auth/dto/login.dto';

export function ApiLogin() {
  return applyDecorators(
    ApiTags('Autenticação'),
    ApiOperation({
      summary: 'Realizar login do usuário',
      description:
        'Gera um token de acesso (JWT) para o usuário se as credenciais forem válidas.',
    }),
    ApiBody({
      type: LoginDto,
      description: 'Credenciais de login (ID de usuário e senha)',
      examples: {
        login_sucesso: {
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
        'Login realizado com sucesso. Retorna os dados do usuário e os tokens.',
    }),
    ApiResponse({
      status: 401,
      description: 'Credenciais inválidas ou não autorizadas.',
    }),
    ApiResponse({
      status: 403,
      description: 'Conta bloqueada ou sem permissões necessárias.',
    }),
  );
}
