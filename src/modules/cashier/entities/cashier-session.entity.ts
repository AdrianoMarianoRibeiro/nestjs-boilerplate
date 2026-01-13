import { BaseEntity } from '../../../common/entities/base.entity';

export class CashierSessionEntity extends BaseEntity {
  userId: bigint;
  openingBalance: number;
  closingBalance?: number;
  status: 'OPEN' | 'CLOSED';
  openedAt: Date;
  closedAt?: Date;

  constructor(partial: Partial<CashierSessionEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
