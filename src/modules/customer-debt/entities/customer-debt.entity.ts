import { BaseEntity } from '../../../common/entities/base.entity';
import { CustomerEntity } from '../../customers/entities/customer.entity';
import { SaleEntity } from '../../sales/entities/sale.entity';
import { CustomerDebtInstallmentEntity } from './customer-debt-installment.entity';

export class CustomerDebtEntity extends BaseEntity {
  saleId?: bigint | null;
  sale?: SaleEntity;
  description?: string | null;
  customerId: bigint;
  customer?: CustomerEntity;
  customerLicenseId: bigint;
  totalAmount: number;
  paidAmount: number;
  installmentsCount: number;
  status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID';
  installments?: CustomerDebtInstallmentEntity[];

  constructor(partial: Partial<CustomerDebtEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.sale) {
      this.sale = new SaleEntity(partial.sale);
    }
    if (partial.customer) {
      this.customer = new CustomerEntity(partial.customer);
    }
    if (partial.installments) {
      this.installments = (
        partial.installments as unknown as CustomerDebtInstallmentEntity[]
      ).map((installment) => new CustomerDebtInstallmentEntity(installment));
    }
  }
}
