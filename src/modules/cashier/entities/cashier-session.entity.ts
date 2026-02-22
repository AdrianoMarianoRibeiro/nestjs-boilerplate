import { BaseEntity } from '../../../common/entities/base.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';
import { SaleEntity } from '../../sales/entities/sale.entity';
import { CashierMovementEntity } from './cashier-movement.entity';

export class CashierSessionEntity extends BaseEntity {
  userId?: bigint;
  user?: UserEntity;
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
  openingBalance: number;
  closingBalance?: number;
  status: 'OPEN' | 'CLOSED';
  openedAt: Date;
  closedAt?: Date;
  sales?: SaleEntity[];
  movements?: CashierMovementEntity[];

  constructor(partial: Partial<CashierSessionEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.user) {
      this.user = new UserEntity(partial.user);
    }
    if (partial.customerLicense) {
      this.customerLicense = new CustomerLicenseEntity(partial.customerLicense);
    }
    if (partial.sales) {
      this.sales = (partial.sales as unknown as SaleEntity[]).map(
        (sale) => new SaleEntity(sale),
      );
    }
    if (partial.movements) {
      this.movements = (
        partial.movements as unknown as CashierMovementEntity[]
      ).map((movement) => new CashierMovementEntity(movement));
    }
  }
}
