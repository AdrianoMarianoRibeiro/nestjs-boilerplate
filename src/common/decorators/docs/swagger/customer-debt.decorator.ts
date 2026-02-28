import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiFindAllCustomerDebts() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todos os fiados',
      description:
        'Retorna uma lista paginada de todos os registros de fiado (dívidas de clientes) com suas parcelas.',
    }),
    ApiQuery({
      name: 'page',
      required: false,
      description: 'Número da página (padrão: 1)',
      type: Number,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Quantidade de itens por página (padrão: 10)',
      type: Number,
    }),
    ApiQuery({
      name: 'search',
      required: false,
      description:
        'Termo de busca (pesquisa por UUID, status ou nome do cliente)',
      type: String,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de fiados retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindCustomerDebtByUuid() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar fiado por UUID',
      description:
        'Retorna os detalhes de um registro de fiado específico com todas as suas parcelas.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do registro de fiado',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Fiado encontrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Fiado não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiPayInstallment() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Pagar parcela de fiado',
      description:
        'Registra o pagamento de uma parcela específica do fiado. Atualiza automaticamente o status da parcela e do fiado (PARTIALLY_PAID ou PAID).',
    }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          installmentUuid: {
            type: 'string',
            format: 'uuid',
            description: 'UUID da parcela a ser paga',
            example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
          },
        },
        required: ['installmentUuid'],
      },
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Parcela paga com sucesso. Retorna o fiado atualizado.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Parcela já foi paga ou fiado já quitado.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Parcela não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiPayInstallmentBatch() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Pagar parcelas em lote',
      description:
        'Registra o pagamento de várias parcelas de uma vez. Duas opções (informe exatamente uma): (1) installmentUuids: lista de UUIDs das parcelas a pagar; (2) debtUuid: UUID do fiado para quitar todas as parcelas pendentes desse fiado. Retorna a lista de fiados atualizados.',
    }),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          installmentUuids: {
            type: 'array',
            items: { type: 'string', format: 'uuid' },
            description:
              'Lista de UUIDs das parcelas a pagar (use este OU debtUuid)',
            example: [
              '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
              '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0c',
            ],
          },
          debtUuid: {
            type: 'string',
            format: 'uuid',
            description:
              'UUID do fiado para quitar todas as parcelas pendentes (use este OU installmentUuids)',
            example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Parcelas pagas com sucesso. Retorna a lista de fiados atualizados.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description:
        'Validação (ambos os campos ou nenhum), parcela já paga, fiado já quitado ou sem parcelas pendentes.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Uma ou mais parcelas ou o fiado não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}
