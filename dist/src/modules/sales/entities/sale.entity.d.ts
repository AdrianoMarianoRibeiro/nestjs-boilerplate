import { BaseEntity } from '../../../common/entities/base.entity';
import { CustomerEntity } from '../../customers/entities/customer.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CashierSessionEntity } from '../../cashier/entities/cashier-session.entity';
import { ProductEntity } from '../../products/entities/product.entity';
export declare class SaleItemEntity extends BaseEntity {
    sale?: SaleEntity;
    product?: ProductEntity;
    quantity: number;
    price: number;
    constructor(partial: Partial<SaleItemEntity>);
}
export declare class SalePaymentEntity extends BaseEntity {
    sale?: SaleEntity;
    method: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'TERM';
    amount: number;
    installments?: number;
    constructor(partial: Partial<SalePaymentEntity>);
}
export declare class SaleEntity extends BaseEntity {
    customer?: CustomerEntity;
    user?: UserEntity;
    cashierSession?: CashierSessionEntity;
    totalValue: number;
    status: 'OPEN' | 'PAID' | 'CANCELED';
    items?: SaleItemEntity[];
    payments?: SalePaymentEntity[];
    constructor(partial: Partial<SaleEntity>);
}
