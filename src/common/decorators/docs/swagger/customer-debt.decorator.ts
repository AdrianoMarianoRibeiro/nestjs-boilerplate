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
import { CreateCustomerDebtWithoutSaleDto } from '../../../../modules/customer-debt/dto/create-customer-debt-without-sale.dto';
import { RegisterDebtPaymentDto } from '../../../../modules/customer-debt/dto/register-debt-payment.dto';
import { RegisterPaymentForCustomerDto } from '../../../../modules/customer-debt/dto/register-payment-for-customer.dto';

export function ApiCreateCustomerDebtWithoutSale() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Nova dívida (sem venda)',
      description:
        'Cria uma dívida para um cliente sem vínculo com venda. Informe cliente, descrição (opcional), valor total, número de parcelas e dia de cobrança (1-31). As parcelas vencem nesse dia em cada mês consecutivo.',
    }),
    ApiBody({
      type: CreateCustomerDebtWithoutSaleDto,
      description: 'Dados da nova dívida',
      examples: {
        body: {
          value: {
            customerUuid: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
            description: 'Compra no fiado',
            totalAmount: 500,
            installmentsCount: 3,
            chargeDay: 5,
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Dívida criada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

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

export function ApiFindAccountsReceivable() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar contas a receber (cards)',
      description:
        'Retorna uma lista paginada em que cada item é um cliente com todas as suas dívidas (um único item por cliente). Prioriza clientes com dívidas PENDING e PARTIAL. Estrutura: data.items[] = { customer, debts[] }.',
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
        'Busca por nome do cliente (case-insensitive). Se informado, aplica contains no nome do cliente.',
      type: String,
    }),
    ApiQuery({
      name: 'status',
      required: false,
      description:
        'Filtrar por status: PENDING, PARTIAL ou PAID. Se não informado, retorna todos.',
      enum: ['PENDING', 'PARTIAL', 'PAID'],
    }),
    ApiQuery({
      name: 'startDate',
      required: false,
      description:
        'Data inicial de criação da dívida (fiado) no formato YYYY-MM-DD. Se não informado, não filtra pela data inicial.',
      type: String,
    }),
    ApiQuery({
      name: 'endDate',
      required: false,
      description:
        'Data final de criação da dívida (fiado) no formato YYYY-MM-DD. Se não informado, não filtra pela data final.',
      type: String,
    }),
    ApiQuery({
      name: 'customerName',
      required: false,
      description:
        'Nome do cliente para filtrar as contas a receber de um único cliente (busca por parte do nome, case-insensitive).',
      type: String,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Lista de itens retornada com sucesso. Cada item contém customer (dados do cliente) e debts (array de dívidas desse cliente). Paginação por quantidade de clientes.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindPaymentHistory() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Histórico de pagamentos por cliente',
      description:
        'Retorna o histórico de pagamentos de todas as dívidas do cliente informado, ordenado por data (mais recente primeiro). Cada item contém a data e o valor pago.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do cliente',
      type: 'string',
      example: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Histórico de pagamentos retornado com sucesso. Lista de itens com date (YYYY-MM-DD) e amount.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente não encontrado.',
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
        'Retorna os detalhes de um registro de fiado específico com todas as suas parcelas e histórico de pagamentos.',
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
        'Registra o pagamento de uma parcela específica do fiado. Atualiza automaticamente o status da parcela e do fiado (PARTIAL ou PAID).',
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

export function ApiRegisterDebtPayment() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Registrar pagamento de dívida (total ou parcial)',
      description:
        'Registra um pagamento para a dívida informada. O valor pode ser total (igual ao restante) ou parcial (menor que o restante). Atualiza o paidAmount e o status da dívida (PENDING, PARTIAL, PAID).',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID da dívida de cliente',
      type: 'string',
      example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    }),
    ApiBody({
      type: RegisterDebtPaymentDto,
      description: 'Dados do pagamento',
      examples: {
        quitar: {
          summary: 'Quitar dívida',
          value: {
            amount: 800,
          },
        },
        parcial: {
          summary: 'Pagamento parcial',
          value: {
            amount: 200,
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Pagamento registrado com sucesso. Retorna a dívida atualizada com os valores total, pago e restante.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description:
        'Valor inválido (menor ou igual a zero, ou maior que o valor restante da dívida).',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Dívida não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

/**
 * Documenta POST /customer-debts/accounts-receivable/payments
 * Dar baixa com um valor que pode quitar 1 ou N dívidas do mesmo cliente.
 */
export function ApiRegisterPaymentForCustomer() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Dar baixa por cliente (1 ou N dívidas)',
      description:
        'Informe o UUID do cliente e o valor. O valor é aplicado às dívidas desse cliente na ordem das mais antigas primeiro, podendo quitar uma ou várias dívidas até o valor acabar. Retorna as dívidas que receberam baixa e o valor restante (se houver).',
    }),
    ApiBody({
      type: RegisterPaymentForCustomerDto,
      description: 'UUID do cliente e valor do pagamento',
      examples: {
        body: {
          value: {
            customerUuid: '019cc4cf-d1ef-7281-a543-7dae4c7b16d6',
            amount: 500,
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Baixa aplicada. Retorna applied (lista de dívidas que receberam pagamento e valor aplicado em cada uma), totalApplied e remainingAmount.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Valor inválido ou customerUuid inválido.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Cliente não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

/**
 * Documenta GET /customer-debts/reports/by-due-date
 * Relatório de vencimentos por data de vencimento.
 */
export function ApiFindReceivablesByDueDateReport() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Relatório de contas a receber por data de vencimento',
      description:
        'Retorna parcelas (a receber) filtradas por intervalo de data de vencimento. ' +
        'Opcionalmente filtra por status da parcela (PENDING, OVERDUE, PAID). ' +
        'Inclui totais e agrupamento por data de vencimento.',
    }),
    ApiQuery({
      name: 'startDate',
      required: false,
      description: 'Data de início do vencimento (YYYY-MM-DD)',
      type: String,
      example: '2026-01-01',
    }),
    ApiQuery({
      name: 'endDate',
      required: false,
      description: 'Data de fim do vencimento (YYYY-MM-DD)',
      type: String,
      example: '2026-01-31',
    }),
    ApiQuery({
      name: 'status',
      required: false,
      description: 'Filtrar por status da parcela',
      enum: ['PENDING', 'OVERDUE', 'PAID'],
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Lista de parcelas no período com summary (totalAmount, totalCount, byDueDate).',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não associado a licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

/**
 * Documenta GET /customer-debts/reports/due-next-days
 * Parcelas a vencer nos próximos N dias.
 */
export function ApiFindInstallmentsDueNextDays() {
  return applyDecorators(
    ApiTags('CustomerDebt'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Parcelas a vencer nos próximos N dias',
      description:
        'Retorna parcelas com status PENDING cuja data de vencimento está entre hoje e hoje + N dias. ' +
        'Útil para cobrança. Parâmetro days (padrão: 7, máx: 365).',
    }),
    ApiQuery({
      name: 'days',
      required: false,
      description: 'Número de dias a partir de hoje (padrão: 7)',
      type: Number,
      example: 7,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description:
        'Lista de parcelas a vencer com summary (totalAmount, totalCount, fromDate, toDate, days).',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não associado a licença de cliente.',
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
