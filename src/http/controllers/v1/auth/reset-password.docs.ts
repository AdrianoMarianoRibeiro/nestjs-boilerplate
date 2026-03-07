import { applyDecorators } from "@nestjs/common";
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";

export function ResetPasswordControllerDocs() {
  return applyDecorators(ApiTags("Auth"));
}

export function ResetPasswordDocs() {
  return applyDecorators(
    ApiOperation({
      summary: "Redefinir senha",
      description:
        "Redefine a senha usando o token recebido por e-mail. O token é de uso único e expira em 1h (configurável).",
    }),
    ApiBody({
      schema: {
        type: "object",
        required: ["token", "password", "confirmPassword"],
        properties: {
          token: {
            type: "string",
            description: "Token recebido no link do e-mail",
            example: "a1b2c3d4e5f6...",
          },
          password: {
            type: "string",
            minLength: 8,
            example: "NovaSenha@123",
          },
          confirmPassword: {
            type: "string",
            example: "NovaSenha@123",
          },
        },
      },
    }),
    ApiResponse({
      status: 204,
      description: "Senha redefinida com sucesso.",
    }),
    ApiResponse({
      status: 400,
      description: "Token inválido ou expirado, ou validação falhou.",
    }),
  );
}
