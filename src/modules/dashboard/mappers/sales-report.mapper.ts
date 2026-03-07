import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { SaleEntity } from '../../sales/entities/sale.entity';
import { SaleMapper } from '../../sales/mappers/sale.mapper';
import {
  SalesReportResult,
  SalesReportSummaryByDay,
  SalesReportSummaryByUser,
  SalesReportSummaryByPaymentMethod,
} from '../use-cases/get-sales-report.use-case';

export abstract class SalesReportMapper {
  static toResponse(result: SalesReportResult) {
    const summary = {
      totalSales: result.totalSales,
      totalAmount: result.totalAmount,
      byDay: result.byDay.map((day: SalesReportSummaryByDay) => ({
        date: day.date,
        salesCount: day.salesCount,
        totalAmount: day.totalAmount,
      })),
      byUser: result.byUser.map((user: SalesReportSummaryByUser) => ({
        userUuid: user.userUuid,
        userName: user.userName,
        salesCount: user.salesCount,
        totalAmount: user.totalAmount,
      })),
      byPaymentMethod: result.byPaymentMethod.map(
        (method: SalesReportSummaryByPaymentMethod) => ({
          method: method.method,
          totalAmount: method.totalAmount,
          salesCount: method.salesCount,
        }),
      ),
    };

    const items = result.items.map((sale: SaleEntity) =>
      SaleMapper.toResponse(sale),
    );

    return HateoasUtil.format(
      {
        items,
        summary,
      },
      [
        {
          rel: 'self',
          method: 'GET',
          href: '/dashboard/reports/sales',
          description: 'Relatório de vendas',
        },
        {
          rel: 'summary',
          method: 'GET',
          href: '/dashboard/summary',
          description: 'Resumo do dashboard por período',
        },
        {
          rel: 'sales',
          method: 'GET',
          href: '/dashboard/sales',
          description: 'Listar vendas por período',
        },
      ],
    );
  }
}
