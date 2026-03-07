import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { UserRepository } from '../../users/repositories/user.repository';
import { SaleEntity } from '../../sales/entities/sale.entity';
import { SaleRepository } from '../../sales/repositories/sale.repository';
import { QuerySalesReportDto } from '../dto/query-sales-report.dto';

export interface SalesReportSummaryByDay {
  date: string;
  salesCount: number;
  totalAmount: number;
}

export interface SalesReportSummaryByUser {
  userUuid: string;
  userName: string;
  salesCount: number;
  totalAmount: number;
}

export interface SalesReportSummaryByPaymentMethod {
  method: string;
  totalAmount: number;
  salesCount: number;
}

export interface SalesReportResult {
  items: SaleEntity[];
  totalSales: number;
  totalAmount: number;
  byDay: SalesReportSummaryByDay[];
  byUser: SalesReportSummaryByUser[];
  byPaymentMethod: SalesReportSummaryByPaymentMethod[];
}

@Injectable()
export class GetSalesReportUseCase {
  constructor(
    private readonly saleRepository: SaleRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    dto: QuerySalesReportDto,
    currentUser: UserEntity,
  ): Promise<SalesReportResult> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const startDate = dto.startDate
      ? new Date(dto.startDate + 'T00:00:00.000Z')
      : undefined;
    const endDate = dto.endDate
      ? new Date(dto.endDate + 'T23:59:59.999Z')
      : undefined;

    let userId: bigint | undefined;
    if (dto.userUuid) {
      const user = await this.userRepository.findByUuid(
        dto.userUuid,
        currentUser,
      );
      if (user?.id) userId = user.id;
    }

    const sales = await this.saleRepository.findForReport(
      customerLicenseId,
      startDate,
      endDate,
      userId,
      dto.paymentMethod,
    );

    const byDayMap = new Map<string, { count: number; amount: number }>();
    const byUserMap = new Map<
      string,
      { userName: string; count: number; amount: number }
    >();
    const byPaymentMethodMap = new Map<
      string,
      { count: number; amount: number }
    >();

    let totalAmount = 0;

    for (const sale of sales) {
      const dateKey = sale.createdAt.toISOString().slice(0, 10);
      const day = byDayMap.get(dateKey) ?? { count: 0, amount: 0 };
      day.count += 1;
      day.amount += sale.totalValue;
      byDayMap.set(dateKey, day);

      const userUuid =
        (sale.user as { uuid?: string } | undefined)?.uuid ??
        String(sale.userId ?? '');
      const userName = sale.user?.name ?? 'N/I';
      const userAgg = byUserMap.get(userUuid) ?? {
        userName,
        count: 0,
        amount: 0,
      };
      userAgg.count += 1;
      userAgg.amount += sale.totalValue;
      byUserMap.set(userUuid, userAgg);

      if (sale.payments?.length) {
        for (const payment of sale.payments) {
          const method = payment.method;
          const methodAgg = byPaymentMethodMap.get(method) ?? {
            count: 0,
            amount: 0,
          };
          methodAgg.amount += payment.amount;
          methodAgg.count += 1;
          byPaymentMethodMap.set(method, methodAgg);
        }
      }

      totalAmount += sale.totalValue;
    }

    const byDay: SalesReportSummaryByDay[] = Array.from(byDayMap.entries())
      .map(([date, agg]) => ({
        date,
        salesCount: agg.count,
        totalAmount: agg.amount,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const byUser: SalesReportSummaryByUser[] = Array.from(byUserMap.entries())
      .map(([userUuid, agg]) => ({
        userUuid,
        userName: agg.userName,
        salesCount: agg.count,
        totalAmount: agg.amount,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    const byPaymentMethod: SalesReportSummaryByPaymentMethod[] = Array.from(
      byPaymentMethodMap.entries(),
    ).map(([method, agg]) => ({
      method,
      totalAmount: agg.amount,
      salesCount: agg.count,
    }));

    return {
      items: sales,
      totalSales: sales.length,
      totalAmount,
      byDay,
      byUser,
      byPaymentMethod,
    };
  }
}
