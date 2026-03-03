import { BaseEntity } from '../../../common/entities/base.entity';
import { CustomerEntity } from '../../customers/entities/customer.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CashierSessionEntity } from '../../cashier/entities/cashier-session.entity';
import { ProductEntity } from '../../products/entities/product.entity';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';
import { CustomerDebtEntity } from '../../customer-debt/entities/customer-debt.entity';

export class SaleItemEntity extends BaseEntity {
  sale?: SaleEntity;
  product?: ProductEntity;
  quantity: number;
  price: number;

  constructor(partial: Partial<SaleItemEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.sale) {
      this.sale = new SaleEntity(partial.sale);
    }
    if (partial.product) {
      this.product = new ProductEntity(partial.product);
    }
  }
}

export class SalePaymentEntity extends BaseEntity {
  sale?: SaleEntity;
  method: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'TERM';
  amount: number;
  installments?: number;

  constructor(partial: Partial<SalePaymentEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.sale) {
      this.sale = new SaleEntity(partial.sale);
    }
  }
}

export type SaleStatus = 'OPEN' | 'PAID' | 'CANCELED';

export class SaleEntity extends BaseEntity {
  customer?: CustomerEntity;
  customerId?: bigint | null;
  user?: UserEntity;
  userId?: bigint | null;
  cashierSession?: CashierSessionEntity;
  cashierSessionId?: bigint | null;
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
  totalValue: number;
  discount: number;
  status: SaleStatus;
  items?: SaleItemEntity[];
  payments?: SalePaymentEntity[];
  debt?: CustomerDebtEntity;

  constructor(partial: Partial<SaleEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.customer) {
      this.customer = new CustomerEntity(partial.customer);
    }
    if (partial.user) {
      this.user = new UserEntity(partial.user);
    }
    if (partial.cashierSession) {
      this.cashierSession = new CashierSessionEntity(partial.cashierSession);
    }
    if (partial.customerLicense) {
      this.customerLicense = new CustomerLicenseEntity(partial.customerLicense);
    }
    if (partial.items) {
      this.items = (partial.items as unknown as SaleItemEntity[]).map(
        (saleItem) => new SaleItemEntity(saleItem),
      );
    }
    if (partial.payments) {
      this.payments = (partial.payments as unknown as SalePaymentEntity[]).map(
        (salePayment) => new SalePaymentEntity(salePayment),
      );
    }
    if (partial.debt) {
      this.debt = new CustomerDebtEntity(partial.debt);
    }
  }
}
