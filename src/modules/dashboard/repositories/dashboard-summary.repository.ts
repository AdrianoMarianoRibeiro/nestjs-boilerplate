import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { DashboardSummaryEntity } from '../entities/dashboard-summary.entity';

export interface UpsertDashboardSummaryData {
  customerLicenseId: bigint;
  date: Date;
  totalSalesCount?: number;
  totalSalesAmount?: number;
  canceledSalesCount?: number;
  canceledSalesAmount?: number;
  paymentCashAmount?: number;
  paymentCreditAmount?: number;
  paymentDebitAmount?: number;
  paymentPixAmount?: number;
  paymentTermAmount?: number;
  totalItemsSold?: number;
  stockMovementsIn?: number;
  stockMovementsOut?: number;
  debtCreatedAmount?: number;
  debtPaidAmount?: number;
  cashierSessionsOpened?: number;
}

@Injectable()
export class DashboardSummaryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async upsertIncrement(data: UpsertDashboardSummaryData): Promise<DashboardSummaryEntity> {
    const summary = await this.prisma.dashboardSummary.upsert({
      where: {
        customerLicenseId_date: {
          customerLicenseId: data.customerLicenseId,
          date: data.date,
        },
      },
      create: {
        customerLicenseId:     data.customerLicenseId,
        date:                  data.date,
        totalSalesCount:       data.totalSalesCount       ?? 0,
        totalSalesAmount:      data.totalSalesAmount      ?? 0,
        canceledSalesCount:    data.canceledSalesCount    ?? 0,
        canceledSalesAmount:   data.canceledSalesAmount   ?? 0,
        paymentCashAmount:     data.paymentCashAmount     ?? 0,
        paymentCreditAmount:   data.paymentCreditAmount   ?? 0,
        paymentDebitAmount:    data.paymentDebitAmount    ?? 0,
        paymentPixAmount:      data.paymentPixAmount      ?? 0,
        paymentTermAmount:     data.paymentTermAmount     ?? 0,
        totalItemsSold:        data.totalItemsSold        ?? 0,
        stockMovementsIn:      data.stockMovementsIn      ?? 0,
        stockMovementsOut:     data.stockMovementsOut     ?? 0,
        debtCreatedAmount:     data.debtCreatedAmount     ?? 0,
        debtPaidAmount:        data.debtPaidAmount        ?? 0,
        cashierSessionsOpened: data.cashierSessionsOpened ?? 0,
      },
      update: {
        ...(data.totalSalesCount       ? { totalSalesCount:       { increment: data.totalSalesCount }       } : {}),
        ...(data.totalSalesAmount      ? { totalSalesAmount:      { increment: data.totalSalesAmount }      } : {}),
        ...(data.canceledSalesCount    ? { canceledSalesCount:    { increment: data.canceledSalesCount }    } : {}),
        ...(data.canceledSalesAmount   ? { canceledSalesAmount:   { increment: data.canceledSalesAmount }   } : {}),
        ...(data.paymentCashAmount     ? { paymentCashAmount:     { increment: data.paymentCashAmount }     } : {}),
        ...(data.paymentCreditAmount   ? { paymentCreditAmount:   { increment: data.paymentCreditAmount }   } : {}),
        ...(data.paymentDebitAmount    ? { paymentDebitAmount:    { increment: data.paymentDebitAmount }    } : {}),
        ...(data.paymentPixAmount      ? { paymentPixAmount:      { increment: data.paymentPixAmount }      } : {}),
        ...(data.paymentTermAmount     ? { paymentTermAmount:     { increment: data.paymentTermAmount }     } : {}),
        ...(data.totalItemsSold        ? { totalItemsSold:        { increment: data.totalItemsSold }        } : {}),
        ...(data.stockMovementsIn      ? { stockMovementsIn:      { increment: data.stockMovementsIn }      } : {}),
        ...(data.stockMovementsOut     ? { stockMovementsOut:     { increment: data.stockMovementsOut }     } : {}),
        ...(data.debtCreatedAmount     ? { debtCreatedAmount:     { increment: data.debtCreatedAmount }     } : {}),
        ...(data.debtPaidAmount        ? { debtPaidAmount:        { increment: data.debtPaidAmount }        } : {}),
        ...(data.cashierSessionsOpened ? { cashierSessionsOpened: { increment: data.cashierSessionsOpened } } : {}),
      },
    });

    return new DashboardSummaryEntity(summary);
  }

  async findByPeriod(
    customerLicenseId: bigint,
    startDate: Date,
    endDate: Date,
  ): Promise<DashboardSummaryEntity[]> {
    const summaries = await this.prisma.dashboardSummary.findMany({
      where: {
        customerLicenseId,
        deletedAt: null,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    return summaries.map((summary) => new DashboardSummaryEntity(summary));
  }
}
