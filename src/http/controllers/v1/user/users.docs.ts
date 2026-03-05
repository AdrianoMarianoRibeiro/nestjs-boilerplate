import { applyDecorators } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";

export function UsersDocs() {
  return applyDecorators(ApiTags("Users"), ApiBearerAuth());
}

export function ListUsersDocs() {
  return applyDecorators(
    ApiOperation({ summary: "Listar usuários" }),
    ApiResponse({
      status: 200,
      description: "Lista de usuários retornada com sucesso.",
    }),
    ApiResponse({ status: 401, description: "Não autenticado." }),
    ApiResponse({
      status: 403,
      description: "Sem permissão para acessar este recurso.",
    }),
  );
}
