import { applyDecorators } from "@nestjs/common";
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";

export function ForgotPasswordControllerDocs() {
  return applyDecorators(ApiTags("Auth"));
}

export function ForgotPasswordDocs() {
  return applyDecorators(
    ApiOperation({
      summary: "Solicitar reset de senha",
      description:
        "Envia um e-mail com link para redefinir a senha. Sempre retorna 204 (não revela se o e-mail existe).",
    }),
    ApiBody({
      schema: {
        type: "object",
        required: ["email"],
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "usuario@exemplo.com",
          },
        },
      },
    }),
    ApiResponse({
      status: 204,
      description:
        "Requisição aceita. Se o e-mail existir, um link será enviado.",
    }),
  );
}
