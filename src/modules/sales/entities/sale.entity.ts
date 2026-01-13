import { BaseEntity } from '../../../common/entities/base.entity';

export class SaleItemEntity extends BaseEntity {
  saleId: bigint;
  productId: bigint;
  quantity: number;
  price: number;

  constructor(partial: Partial<SaleItemEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}

export class SalePaymentEntity extends BaseEntity {
  saleId: bigint;
  method: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'TERM';
  amount: number;
  installments?: number;

  constructor(partial: Partial<SalePaymentEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}

export class SaleEntity extends BaseEntity {
  customerId?: bigint;
  userId: bigint;
  cashierSessionId: bigint;
  totalValue: number;
  status: 'OPEN' | 'PAID' | 'CANCELED';
  items: SaleItemEntity[];
  payments: SalePaymentEntity[];

  constructor(partial: Partial<SaleEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
