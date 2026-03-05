import { applyDecorators } from "@nestjs/common";
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";

export function AuthenticateControllerDocs() {
  return applyDecorators(ApiTags("Auth"));
}

export function AuthenticateDocs() {
  return applyDecorators(
    ApiOperation({
      summary: "Autenticar usuário",
      description:
        "Autentica com e-mail e senha. Retorna um access token JWT e seta o refresh token em cookie HttpOnly.",
    }),
    ApiBody({
      schema: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "usuario@exemplo.com",
          },
          password: { type: "string", example: "senhaSegura123" },
        },
      },
    }),
    ApiResponse({
      status: 200,
      description:
        "Autenticado com sucesso. O refresh token é enviado via cookie `refreshToken` (HttpOnly).",
      schema: {
        type: "object",
        properties: {
          accessToken: {
            type: "string",
            example: "eyJhbGciOiJSUzI1NiJ9...",
          },
        },
      },
    }),
    ApiCookieAuth("refreshToken"),
    ApiResponse({ status: 401, description: "Credenciais inválidas." }),
  );
}
