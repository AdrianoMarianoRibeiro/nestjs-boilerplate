import { DashboardSummaryEntity } from '../entities/dashboard-summary.entity';
import { DashboardPeriodSummary } from '../use-cases/get-dashboard-summary.use-case';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class DashboardSummaryMapper {
  static toResponse(periodSummary: DashboardPeriodSummary) {
    return HateoasUtil.format(
      {
        period:         periodSummary.period,
        totals:         periodSummary.totals,
        dailyBreakdown: periodSummary.dailyBreakdown.map((summary) =>
          DashboardSummaryMapper.toDailyItem(summary),
        ),
      },
      [
        {
          rel:         'self',
          method:      'GET',
          href:        '/dashboard/summary',
          description: 'Resumo do dashboard por período',
        },
        {
          rel:         'transactions',
          method:      'GET',
          href:        '/dashboard/transactions',
          description: 'Log de transações do dashboard',
        },
      ],
    );
  }

  static toDailyItem(summary: DashboardSummaryEntity) {
    return {
      uuid:                  summary.uuid,
      date:                  summary.date,
      totalSalesCount:       summary.totalSalesCount,
      totalSalesAmount:      summary.totalSalesAmount,
      canceledSalesCount:    summary.canceledSalesCount,
      canceledSalesAmount:   summary.canceledSalesAmount,
      paymentCashAmount:     summary.paymentCashAmount,
      paymentCreditAmount:   summary.paymentCreditAmount,
      paymentDebitAmount:    summary.paymentDebitAmount,
      paymentPixAmount:      summary.paymentPixAmount,
      paymentTermAmount:     summary.paymentTermAmount,
      totalItemsSold:        summary.totalItemsSold,
      stockMovementsIn:      summary.stockMovementsIn,
      stockMovementsOut:     summary.stockMovementsOut,
      debtCreatedAmount:     summary.debtCreatedAmount,
      debtPaidAmount:        summary.debtPaidAmount,
      cashierSessionsOpened: summary.cashierSessionsOpened,
    };
  }

  static toLinksDefault() {
    return HateoasUtil.format(
      {},
      [
        {
          rel:         'summary',
          href:        '/dashboard/summary',
          method:      'GET',
          description: 'Obter resumo do dashboard',
        },
        {
          rel:         'transactions',
          href:        '/dashboard/transactions',
          method:      'GET',
          description: 'Log de transações do dashboard',
        },
      ],
    );
  }
}
