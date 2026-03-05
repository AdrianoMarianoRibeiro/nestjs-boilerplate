import { applyDecorators } from "@nestjs/common";
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";

export function RefreshTokenControllerDocs() {
  return applyDecorators(ApiTags("Auth"));
}

export function RefreshTokenDocs() {
  return applyDecorators(
    ApiCookieAuth("refreshToken"),
    ApiOperation({
      summary: "Renovar tokens",
      description:
        "Usa o refresh token do cookie HttpOnly para emitir um novo access token e um novo refresh token (rotação). O refresh token antigo é invalidado.",
    }),
    ApiResponse({
      status: 200,
      description: "Tokens renovados com sucesso.",
      schema: {
        type: "object",
        properties: {
          accessToken: { type: "string", example: "eyJhbGciOiJSUzI1NiJ9..." },
        },
      },
    }),
    ApiResponse({
      status: 401,
      description: "Refresh token inválido ou expirado.",
    }),
  );
}
