import { BaseEntity } from '../../../common/entities/base.entity';

export class CustomerEntity extends BaseEntity {
  name: string;
  phone?: string;
  cpf?: string;
  address?: string;

  constructor(partial: Partial<CustomerEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
