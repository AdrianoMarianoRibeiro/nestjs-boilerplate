import { Injectable } from '@nestjs/common';
import {
  DashboardSummaryRepository,
  UpsertDashboardSummaryData,
} from '../repositories/dashboard-summary.repository';

function toDayStart(date: Date): Date {
  const dayStart = new Date(date);
  dayStart.setUTCHours(0, 0, 0, 0);
  return dayStart;
}

export interface SaleCreatedSummaryInput {
  customerLicenseId: bigint;
  totalSalesAmount: number;
  payments: { method: string; amount: number }[];
  totalItemsSold: number;
  occurredAt?: Date;
}

export interface SaleCanceledSummaryInput {
  customerLicenseId: bigint;
  canceledSalesAmount: number;
  occurredAt?: Date;
}

export interface StockMovementSummaryInput {
  customerLicenseId: bigint;
  type: 'IN' | 'OUT';
  quantity: number;
  occurredAt?: Date;
}

export interface DebtCreatedSummaryInput {
  customerLicenseId: bigint;
  debtCreatedAmount: number;
  occurredAt?: Date;
}

export interface DebtPaidSummaryInput {
  customerLicenseId: bigint;
  debtPaidAmount: number;
  occurredAt?: Date;
}

export interface CashierOpenedSummaryInput {
  customerLicenseId: bigint;
  occurredAt?: Date;
}

@Injectable()
export class UpsertDashboardSummaryUseCase {
  constructor(
    private readonly dashboardSummaryRepository: DashboardSummaryRepository,
  ) {}

  async onSaleCreated(input: SaleCreatedSummaryInput): Promise<void> {
    const date = toDayStart(input.occurredAt ?? new Date());

    const paymentIncrement: Partial<UpsertDashboardSummaryData> = {};
    for (const payment of input.payments) {
      switch (payment.method) {
        case 'CASH':
          paymentIncrement.paymentCashAmount =
            (paymentIncrement.paymentCashAmount ?? 0) + payment.amount;
          break;
        case 'CREDIT_CARD':
          paymentIncrement.paymentCreditAmount =
            (paymentIncrement.paymentCreditAmount ?? 0) + payment.amount;
          break;
        case 'DEBIT_CARD':
          paymentIncrement.paymentDebitAmount =
            (paymentIncrement.paymentDebitAmount ?? 0) + payment.amount;
          break;
        case 'PIX':
          paymentIncrement.paymentPixAmount =
            (paymentIncrement.paymentPixAmount ?? 0) + payment.amount;
          break;
        case 'TERM':
          paymentIncrement.paymentTermAmount =
            (paymentIncrement.paymentTermAmount ?? 0) + payment.amount;
          break;
      }
    }

    await this.dashboardSummaryRepository.upsertIncrement({
      customerLicenseId: input.customerLicenseId,
      date,
      totalSalesCount:  1,
      totalSalesAmount: input.totalSalesAmount,
      totalItemsSold:   input.totalItemsSold,
      ...paymentIncrement,
    });
  }

  async onSaleCanceled(input: SaleCanceledSummaryInput): Promise<void> {
    const date = toDayStart(input.occurredAt ?? new Date());

    await this.dashboardSummaryRepository.upsertIncrement({
      customerLicenseId:   input.customerLicenseId,
      date,
      canceledSalesCount:  1,
      canceledSalesAmount: input.canceledSalesAmount,
    });
  }

  async onStockMovement(input: StockMovementSummaryInput): Promise<void> {
    const date = toDayStart(input.occurredAt ?? new Date());

    await this.dashboardSummaryRepository.upsertIncrement({
      customerLicenseId: input.customerLicenseId,
      date,
      ...(input.type === 'IN'
        ? { stockMovementsIn:  input.quantity }
        : { stockMovementsOut: input.quantity }),
    });
  }

  async onDebtCreated(input: DebtCreatedSummaryInput): Promise<void> {
    const date = toDayStart(input.occurredAt ?? new Date());

    await this.dashboardSummaryRepository.upsertIncrement({
      customerLicenseId: input.customerLicenseId,
      date,
      debtCreatedAmount: input.debtCreatedAmount,
    });
  }

  async onDebtPaid(input: DebtPaidSummaryInput): Promise<void> {
    const date = toDayStart(input.occurredAt ?? new Date());

    await this.dashboardSummaryRepository.upsertIncrement({
      customerLicenseId: input.customerLicenseId,
      date,
      debtPaidAmount: input.debtPaidAmount,
    });
  }

  async onCashierOpened(input: CashierOpenedSummaryInput): Promise<void> {
    const date = toDayStart(input.occurredAt ?? new Date());

    await this.dashboardSummaryRepository.upsertIncrement({
      customerLicenseId:    input.customerLicenseId,
      date,
      cashierSessionsOpened: 1,
    });
  }
}
