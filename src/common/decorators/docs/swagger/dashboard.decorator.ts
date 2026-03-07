import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

/**
 * Documenta GET /dashboard/summary
 *
 * Retorna métricas pré-agregadas por período para o dashboard da loja.
 * Disponível para ADMIN e OPERATOR do tenant.
 *
 * Parâmetros de query:
 * - startDate (opcional): Data de início no formato YYYY-MM-DD. Padrão: primeiro dia do mês corrente.
 * - endDate (opcional): Data de fim no formato YYYY-MM-DD. Padrão: último dia do mês corrente.
 *
 * Retorno:
 * - period: Período consultado (startDate e endDate efetivos)
 * - totals: Totais agregados do período (vendas, cancelamentos, pagamentos por método, itens vendidos,
 *           movimentações de estoque, débitos criados/pagos, sessões de caixa)
 * - dailyBreakdown: Array com um registro por dia do período contendo as métricas diárias
 * - _links: Links HATEOAS para navegação
 *
 * Erros possíveis:
 * - 401 Unauthorized: Token JWT ausente ou inválido
 * - 403 Forbidden: Usuário sem permissão ou não associado a licença de cliente
 */
export function ApiGetDashboardSummary() {
  return applyDecorators(
    ApiTags('Dashboard'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Resumo do dashboard por período',
      description:
        'Retorna métricas pré-agregadas: total de vendas, cancelamentos, breakdown de pagamentos ' +
        'por método (CASH, CREDIT_CARD, DEBIT_CARD, PIX, TERM), total de itens vendidos, ' +
        'movimentações de estoque (entrada e saída), débitos criados/pagos e sessões de caixa abertas. ' +
        'Inclui o detalhamento diário do período. Se não informado, o período padrão é o mês corrente. ' +
        'Acessível por ADMIN e OPERATOR.',
    }),
    ApiQuery({
      name: 'startDate',
      required: false,
      description:
        'Data de início do período (formato: YYYY-MM-DD). Padrão: primeiro dia do mês corrente.',
      type: String,
      example: '2026-01-01',
    }),
    ApiQuery({
      name: 'endDate',
      required: false,
      description:
        'Data de fim do período (formato: YYYY-MM-DD). Padrão: último dia do mês corrente.',
      type: String,
      example: '2026-01-31',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Resumo do dashboard retornado com sucesso.',
      schema: {
        example: {
          statusCode: 200,
          message: 'Operação realizada com sucesso!',
          data: {
            period: { startDate: '2026-01-01', endDate: '2026-01-31' },
            totals: {
              totalSalesCount: 142,
              totalSalesAmount: 18540.56,
              canceledSalesCount: 3,
              canceledSalesAmount: 210.5,
              paymentCashAmount: 5200.25,
              paymentCreditAmount: 8340.5,
              paymentDebitAmount: 2100.75,
              paymentPixAmount: 2700.3,
              paymentTermAmount: 200.9,
              totalItemsSold: 389,
              stockMovementsIn: 150,
              stockMovementsOut: 389,
              debtCreatedAmount: 200.4,
              debtPaidAmount: 100.8,
              cashierSessionsOpened: 22,
            },
            dailyBreakdown: [
              {
                uuid: '018d39c4-0000-7000-0000-000000000001',
                date: '2026-01-01T00:00:00.000Z',
                totalSalesCount: 5,
                totalSalesAmount: 620.1,
                canceledSalesCount: 0,
                canceledSalesAmount: 0,
                paymentCashAmount: 200.7,
                paymentCreditAmount: 420.33,
                paymentDebitAmount: 0,
                paymentPixAmount: 0,
                paymentTermAmount: 0,
                totalItemsSold: 14,
                stockMovementsIn: 0,
                stockMovementsOut: 14,
                debtCreatedAmount: 0,
                debtPaidAmount: 0,
                cashierSessionsOpened: 1,
              },
            ],
            _links: {
              self: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/dashboard/summary',
                description: 'Resumo do dashboard por período',
              },
              transactions: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/dashboard/transactions',
                description: 'Log de transações do dashboard',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado. Token JWT ausente ou inválido.',
    }),
  );
}

/**
 * Documenta GET /dashboard/transactions
 *
 * Retorna log paginado de todas as transações registradas no sistema para auditoria administrativa.
 * Exclusivo para usuários com role ADMIN.
 *
 * Tipos de transação disponíveis:
 * - SALE_CREATED: Venda criada
 * - SALE_CANCELED: Venda cancelada
 * - STOCK_IN: Entrada de estoque
 * - STOCK_OUT: Saída de estoque (gerada automaticamente na venda)
 * - DEBT_PAYMENT: Pagamento de parcela de fiado
 * - CASHIER_OPENED: Sessão de caixa aberta
 * - CASHIER_CLOSED: Sessão de caixa fechada
 *
 * Parâmetros de query:
 * - page (opcional): Número da página. Padrão: 1.
 * - limit (opcional): Itens por página. Padrão: 10.
 * - type (opcional): Filtrar por tipo de transação.
 * - startDate (opcional): Data de início no formato YYYY-MM-DD.
 * - endDate (opcional): Data de fim no formato YYYY-MM-DD.
 *
 * Retorno:
 * - items: Array de transações com uuid, type, referenceUuid, amount, description, metadata, occurredAt
 * - meta: Metadados de paginação (total, page, limit, totalPages, hasNextPage, hasPreviousPage)
 * - _links: Links HATEOAS para navegação
 *
 * Erros possíveis:
 * - 401 Unauthorized: Token JWT ausente ou inválido
 * - 403 Forbidden: Usuário sem role ADMIN ou não associado a licença de cliente
 */
export function ApiGetDashboardTransactions() {
  return applyDecorators(
    ApiTags('Dashboard'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Log de transações do dashboard (somente ADMIN)',
      description:
        'Retorna lista paginada de todas as transações registradas para auditoria administrativa: ' +
        'SALE_CREATED, SALE_CANCELED, STOCK_IN, STOCK_OUT, DEBT_PAYMENT, CASHIER_OPENED, CASHIER_CLOSED. ' +
        'Permite filtrar por tipo de transação e período. Exclusivo para administradores (ADMIN).',
    }),
    ApiQuery({
      name: 'page',
      required: false,
      description: 'Número da página (padrão: 1)',
      type: Number,
      example: 1,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Quantidade de itens por página (padrão: 10)',
      type: Number,
      example: 10,
    }),
    ApiQuery({
      name: 'type',
      required: false,
      description: 'Filtrar por tipo de transação',
      enum: [
        'SALE_CREATED',
        'SALE_CANCELED',
        'STOCK_IN',
        'STOCK_OUT',
        'DEBT_PAYMENT',
        'CASHIER_OPENED',
        'CASHIER_CLOSED',
      ],
    }),
    ApiQuery({
      name: 'startDate',
      required: false,
      description: 'Data de início (formato: YYYY-MM-DD)',
      type: String,
      example: '2026-01-01',
    }),
    ApiQuery({
      name: 'endDate',
      required: false,
      description: 'Data de fim (formato: YYYY-MM-DD)',
      type: String,
      example: '2026-01-31',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de transações retornada com sucesso.',
      schema: {
        example: {
          statusCode: 200,
          message: 'Operação realizada com sucesso!',
          data: {
            items: [
              {
                uuid: '018d39c4-0000-7000-0000-000000000002',
                type: 'SALE_CREATED',
                referenceUuid: '018d3a00-0000-7000-0000-000000000001',
                amount: 150.45,
                description: 'Venda criada com 3 produto(s)',
                metadata: {
                  itemsCount: 3,
                  totalItems: 5,
                  paymentMethods: ['CASH', 'CREDIT_CARD'],
                  hasDebt: false,
                },
                occurredAt: '2026-01-15T14:32:00.000Z',
                createdAt: '2026-01-15T14:32:00.001Z',
                updatedAt: '2026-01-15T14:32:00.001Z',
                _links: {
                  all: {
                    type: 'GET',
                    href: 'http://localhost:3335/api/v1/dashboard/transactions',
                    description: 'Listar todas as transações',
                  },
                },
              },
            ],
            meta: {
              total: 1024,
              page: 1,
              limit: 10,
              totalPages: 103,
              hasNextPage: true,
              hasPreviousPage: false,
            },
            _links: {
              transactions: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/dashboard/transactions',
                description: 'Listar transações do dashboard',
              },
              summary: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/dashboard/summary',
                description: 'Resumo do dashboard por período',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description:
        'Usuário sem role ADMIN ou não associado a licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado. Token JWT ausente ou inválido.',
    }),
  );
}

/**
 * Documenta GET /dashboard/sales
 *
 * Lista as vendas do tenant filtradas por período para uso no dashboard.
 * Disponível para ADMIN e OPERATOR.
 *
 * Parâmetros de query:
 * - page (opcional): Número da página. Padrão: 1.
 * - limit (opcional): Itens por página. Padrão: 10.
 * - search (opcional): Termo de busca por UUID ou status da venda.
 * - startDate (opcional): Data de início no formato YYYY-MM-DD.
 * - endDate (opcional): Data de fim no formato YYYY-MM-DD.
 *
 * Retorno:
 * - items: Lista paginada de vendas no período filtrado.
 * - meta: Metadados de paginação.
 * - _links: Links HATEOAS para navegação.
 */
export function ApiGetDashboardSalesByPeriod() {
  return applyDecorators(
    ApiTags('Dashboard'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar vendas por período para o dashboard',
      description:
        'Retorna a lista paginada de vendas do tenant filtradas por período, ' +
        'para ser utilizada em telas de dashboard (gráficos, listagens detalhadas). ' +
        'Acessível para ADMIN e OPERATOR.',
    }),
    ApiQuery({
      name: 'page',
      required: false,
      description: 'Número da página (padrão: 1)',
      type: Number,
      example: 1,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      description: 'Quantidade de itens por página (padrão: 10)',
      type: Number,
      example: 10,
    }),
    ApiQuery({
      name: 'search',
      required: false,
      description:
        'Termo de busca aplicado ao UUID ou status da venda (ex.: PAID, OPEN, CANCELED).',
      type: String,
      example: 'PAID',
    }),
    ApiQuery({
      name: 'startDate',
      required: false,
      description:
        'Data de início do período (formato: YYYY-MM-DD). Se não informado, não há limite inferior.',
      type: String,
      example: '2026-01-01',
    }),
    ApiQuery({
      name: 'endDate',
      required: false,
      description:
        'Data de fim do período (formato: YYYY-MM-DD). Se não informado, não há limite superior.',
      type: String,
      example: '2026-01-31',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de vendas por período retornada com sucesso.',
      schema: {
        example: {
          statusCode: 200,
          message: 'Operação realizada com sucesso!',
          data: {
            items: [
              {
                uuid: '018d39c4-0000-7000-0000-000000000010',
                totalValue: 150.5,
                status: 'PAID',
                createdAt: '2026-01-15T14:32:00.000Z',
                updatedAt: '2026-01-15T14:35:00.000Z',
                customer: {
                  uuid: '018d39c4-0000-7000-0000-000000000020',
                  name: 'Cliente Exemplo',
                },
                payments: [
                  {
                    method: 'CREDIT_CARD',
                    amount: 150.5,
                    installments: 1,
                  },
                ],
                _links: {
                  self: {
                    type: 'GET',
                    href: '/sales/018d39c4-0000-7000-0000-000000000010',
                    description: 'Detalhes da venda',
                  },
                },
              },
            ],
            meta: {
              total: 1,
              page: 1,
              limit: 10,
              totalPages: 1,
              hasNextPage: false,
              hasPreviousPage: false,
            },
            _links: {
              sales: {
                type: 'GET',
                href: '/dashboard/sales',
                description: 'Listar vendas por período para o dashboard',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado. Token JWT ausente ou inválido.',
    }),
  );
}

/**
 * Documenta GET /dashboard/reports/sales
 *
 * Relatório de vendas: listagem de vendas no período com totais agregados por dia,
 * por operador (vendedor) e por método de pagamento. Disponível para ADMIN e OPERATOR.
 *
 * Parâmetros de query:
 * - startDate (opcional): Data de início no formato YYYY-MM-DD.
 * - endDate (opcional): Data de fim no formato YYYY-MM-DD.
 * - userUuid (opcional): UUID do vendedor/operador para filtrar vendas.
 * - paymentMethod (opcional): CASH, CREDIT_CARD, DEBIT_CARD, PIX ou TERM.
 *
 * Retorno:
 * - items: Lista de vendas no período (com itens e pagamentos).
 * - summary: totalSales, totalAmount, byDay[], byUser[], byPaymentMethod[].
 * - _links: Links HATEOAS.
 *
 * Erros possíveis:
 * - 401 Unauthorized: Token JWT ausente ou inválido.
 * - 403 Forbidden: Usuário não associado a licença de cliente.
 */
export function ApiGetDashboardSalesReport() {
  return applyDecorators(
    ApiTags('Dashboard'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Relatório de vendas',
      description:
        'Retorna relatório de vendas no período com listagem e totais agregados por dia, ' +
        'por operador (vendedor) e por método de pagamento. Filtros opcionais: data início/fim, ' +
        'vendedor (userUuid) e método de pagamento. Acessível para ADMIN e OPERATOR.',
    }),
    ApiQuery({
      name: 'startDate',
      required: false,
      description: 'Data de início do período (YYYY-MM-DD)',
      type: String,
      example: '2026-01-01',
    }),
    ApiQuery({
      name: 'endDate',
      required: false,
      description: 'Data de fim do período (YYYY-MM-DD)',
      type: String,
      example: '2026-01-31',
    }),
    ApiQuery({
      name: 'userUuid',
      required: false,
      description: 'Filtrar por UUID do vendedor/operador',
      type: String,
    }),
    ApiQuery({
      name: 'paymentMethod',
      required: false,
      description: 'Filtrar por método de pagamento',
      enum: ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'TERM'],
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Relatório de vendas retornado com sucesso.',
      schema: {
        example: {
          statusCode: 200,
          message: 'Operação realizada com sucesso!',
          data: {
            items: [
              {
                uuid: '018d39c4-0000-7000-0000-000000000010',
                totalValue: 150.5,
                status: 'PAID',
                createdAt: '2026-01-15T14:32:00.000Z',
                payments: [{ method: 'CREDIT_CARD', amount: 150.5 }],
                _links: { self: { type: 'GET', href: '/sales/...' } },
              },
            ],
            summary: {
              totalSales: 42,
              totalAmount: 8750.25,
              byDay: [
                { date: '2026-01-01', salesCount: 5, totalAmount: 620.1 },
              ],
              byUser: [
                {
                  userUuid: '018d39c4-0000-7000-0000-000000000001',
                  userName: 'Operador 1',
                  salesCount: 20,
                  totalAmount: 4100.5,
                },
              ],
              byPaymentMethod: [
                { method: 'CASH', totalAmount: 2000, salesCount: 15 },
                { method: 'PIX', totalAmount: 1500.25, salesCount: 10 },
              ],
            },
            _links: {
              self: {
                type: 'GET',
                href: '/dashboard/reports/sales',
                description: 'Relatório de vendas',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado. Token JWT ausente ou inválido.',
    }),
  );
}
