import { BaseEntity } from '../../../common/entities/base.entity';

export class DashboardSummaryEntity extends BaseEntity {
  customerLicenseId: bigint;
  date: Date;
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

  constructor(partial: Partial<DashboardSummaryEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
