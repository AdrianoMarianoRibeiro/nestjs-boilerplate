import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CashierSessionSummary } from '../use-cases/cashier-session-summary.use-case';
import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';

export abstract class CashierMapper {
  static toResponse(session: CashierSessionEntity) {
    const { id, userId, customerLicenseId, sales, ...sessionResponse } =
      session;
    void id;
    void userId;
    void customerLicenseId;
    void sales;

    if (sessionResponse.user) {
      const { id, password, customerLicenseId, ...userResponse } =
        sessionResponse.user as any;
      void id;
      void password;
      void customerLicenseId;
      sessionResponse.user = userResponse;
    }

    const links = [
      {
        rel: 'self',
        method: 'GET',
        href: `/cashier/session/${session.uuid}`,
      },
      {
        rel: 'summary',
        method: 'GET',
        href: `/cashier/session/${session.uuid}/summary`,
      },
      { rel: 'all', method: 'GET', href: '/cashier/sessions' },
    ];

    if (session.status === 'OPEN') {
      links.push({
        rel: 'close',
        method: 'POST',
        href: `/cashier/${session.uuid}/close`,
      });
    }

    return HateoasUtil.format(sessionResponse, links);
  }

  static toSummaryResponse(summary: CashierSessionSummary) {
    const totalPaymentsAmount = Object.values(summary.paymentTotals).reduce(
      (sum, value) => ArithmeticOperationUtil.addition(sum, value),
      0,
    );

    const paymentsWithPercentage = Object.entries(summary.paymentTotals).reduce(
      (acc, [method, amount]) => {
        acc[method] = {
          amount,
          percentage:
            totalPaymentsAmount > 0
              ? Number(((amount / totalPaymentsAmount) * 100).toFixed(1))
              : 0,
        };
        return acc;
      },
      {} as Record<string, { amount: number; percentage: number }>,
    );

    return HateoasUtil.format(
      {
        sessionUuid: summary.session.uuid,
        sessionStatus: summary.session.status,
        openedAt: summary.session.openedAt,
        openingBalance: summary.session.openingBalance,
        closingBalance: summary.session.closingBalance ?? null,
        salesCount: summary.salesCount,
        totalSales: summary.totalSales,
        totalBleed: summary.totalBleed,
        totalSupply: summary.totalSupply,
        currentBalance: summary.expectedBalance,
        difference: summary.difference,
        paymentTotals: paymentsWithPercentage,
      },
      [
        {
          rel: 'session',
          method: 'GET',
          href: `/cashier/session/${summary.session.uuid}`,
        },
        { rel: 'all', method: 'GET', href: '/cashier/sessions' },
      ],
    );
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'open',
        href: '/cashier/open',
        method: 'POST',
        description: 'Abrir novo caixa',
      },
    ]);
  }
}
