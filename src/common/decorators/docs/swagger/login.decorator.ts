import { applyDecorators, Body } from '@nestjs/common';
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
