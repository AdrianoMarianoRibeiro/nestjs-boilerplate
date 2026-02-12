import { BaseEntity } from '../../../common/entities/base.entity';

export class CustomerDebtInstallmentEntity extends BaseEntity {
  customerDebtId: bigint;
  installmentNumber: number;
  amount: number;
  dueDate: Date;
  paidAt?: Date | null;
  status: 'PENDING' | 'PAID' | 'OVERDUE';

  constructor(partial: Partial<CustomerDebtInstallmentEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
