import { HttpStatus, Injectable } from '@nestjs/common';
import { DashboardSummaryRepository } from '../repositories/dashboard-summary.repository';
import { DashboardSummaryEntity } from '../entities/dashboard-summary.entity';
import { QueryDashboardSummaryDto } from '../dto/query-dashboard-summary.dto';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';

export interface DashboardPeriodTotals {
  totalSalesCount: number;
  totalSalesAmount: number;
  canceledSalesCount: number;
  canceledSalesAmount: number;
  paymentCashAmount: number;
  paymentCreditAmount: number;
  paymentDebitAmount: number;
  paymentPixAmount: number;
  paymentTermAmount: number;
  totalItemsSold: number;
  stockMovementsIn: number;
  stockMovementsOut: number;
  debtCreatedAmount: number;
  debtPaidAmount: number;
  cashierSessionsOpened: number;
}

export interface DashboardPeriodSummary {
  period: { startDate: string; endDate: string };
  totals: DashboardPeriodTotals;
  dailyBreakdown: DashboardSummaryEntity[];
}

@Injectable()
export class GetDashboardSummaryUseCase {
  constructor(
    private readonly dashboardSummaryRepository: DashboardSummaryRepository,
  ) {}

  async execute(
    dto: QueryDashboardSummaryDto,
    currentUser: UserEntity,
  ): Promise<DashboardPeriodSummary> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const now = new Date();
    const startDate = dto.startDate
      ? new Date(dto.startDate + 'T00:00:00.000Z')
      : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const endDate = dto.endDate
      ? new Date(dto.endDate + 'T23:59:59.999Z')
      : new Date(
          Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth() + 1,
            0,
            23,
            59,
            59,
            999,
          ),
        );

    const dailyBreakdown = await this.dashboardSummaryRepository.findByPeriod(
      customerLicenseId,
      startDate,
      endDate,
    );

    const emptyTotals: DashboardPeriodTotals = {
      totalSalesCount: 0,
      totalSalesAmount: 0,
      canceledSalesCount: 0,
      canceledSalesAmount: 0,
      paymentCashAmount: 0,
      paymentCreditAmount: 0,
      paymentDebitAmount: 0,
      paymentPixAmount: 0,
      paymentTermAmount: 0,
      totalItemsSold: 0,
      stockMovementsIn: 0,
      stockMovementsOut: 0,
      debtCreatedAmount: 0,
      debtPaidAmount: 0,
      cashierSessionsOpened: 0,
    };

    const totals = dailyBreakdown.reduce((accumulator, summary) => {
      return {
        totalSalesCount: accumulator.totalSalesCount + summary.totalSalesCount,
        totalSalesAmount: ArithmeticOperationUtil.addition(
          accumulator.totalSalesAmount,
          summary.totalSalesAmount,
        ),
        canceledSalesCount:
          accumulator.canceledSalesCount + summary.canceledSalesCount,
        canceledSalesAmount: ArithmeticOperationUtil.addition(
          accumulator.canceledSalesAmount,
          summary.canceledSalesAmount,
        ),
        paymentCashAmount: ArithmeticOperationUtil.addition(
          accumulator.paymentCashAmount,
          summary.paymentCashAmount,
        ),
        paymentCreditAmount: ArithmeticOperationUtil.addition(
          accumulator.paymentCreditAmount,
          summary.paymentCreditAmount,
        ),
        paymentDebitAmount: ArithmeticOperationUtil.addition(
          accumulator.paymentDebitAmount,
          summary.paymentDebitAmount,
        ),
        paymentPixAmount: ArithmeticOperationUtil.addition(
          accumulator.paymentPixAmount,
          summary.paymentPixAmount,
        ),
        paymentTermAmount: ArithmeticOperationUtil.addition(
          accumulator.paymentTermAmount,
          summary.paymentTermAmount,
        ),
        totalItemsSold: accumulator.totalItemsSold + summary.totalItemsSold,
        stockMovementsIn:
          accumulator.stockMovementsIn + summary.stockMovementsIn,
        stockMovementsOut:
          accumulator.stockMovementsOut + summary.stockMovementsOut,
        debtCreatedAmount: ArithmeticOperationUtil.addition(
          accumulator.debtCreatedAmount,
          summary.debtCreatedAmount,
        ),
        debtPaidAmount: ArithmeticOperationUtil.addition(
          accumulator.debtPaidAmount,
          summary.debtPaidAmount,
        ),
        cashierSessionsOpened:
          accumulator.cashierSessionsOpened + summary.cashierSessionsOpened,
      };
    }, emptyTotals);

    return {
      period: {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      },
      totals,
      dailyBreakdown,
    };
  }
}
