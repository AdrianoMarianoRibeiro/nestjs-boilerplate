import { BaseEntity } from '../../../common/entities/base.entity';
import { UserEntity } from '../../users/entities/user.entity';

export class CashierSessionEntity extends BaseEntity {
  user?: UserEntity;
  openingBalance: number;
  closingBalance?: number;
  status: 'OPEN' | 'CLOSED';
  openedAt: Date;
  closedAt?: Date;

  constructor(partial: Partial<CashierSessionEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.user) {
      this.user = new UserEntity(partial.user);
    }
  }
}
