import { BaseEntity } from '../../../common/entities/base.entity';

export type DashboardTransactionType =
  | 'SALE_CREATED'
  | 'SALE_CANCELED'
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'DEBT_PAYMENT'
  | 'CASHIER_OPENED'
  | 'CASHIER_CLOSED';

export class DashboardTransactionEntity extends BaseEntity {
  customerLicenseId: bigint;
  type: DashboardTransactionType;
  referenceUuid?: string | null;
  amount?: number | null;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
  occurredAt: Date;

  constructor(partial: Partial<DashboardTransactionEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
