import { applyDecorators } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";

export function LogoutControllerDocs() {
  return applyDecorators(ApiTags("Auth"));
}

export function LogoutDocs() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Encerrar sessão",
      description:
        "Invalida o access token atual e o refresh token (se presente no cookie), adicionando-os à blacklist do Redis.",
    }),
    ApiResponse({ status: 204, description: "Sessão encerrada com sucesso." }),
    ApiResponse({
      status: 401,
      description: "Token inválido ou não fornecido.",
    }),
  );
}
