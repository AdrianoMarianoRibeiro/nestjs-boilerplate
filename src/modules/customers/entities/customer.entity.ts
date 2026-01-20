import { BaseEntity } from '../../../common/entities/base.entity';
import { SaleEntity } from '../../sales/entities/sale.entity';

export class CustomerEntity extends BaseEntity {
  name: string;
  phone?: string;
  cpf?: string;
  address?: string;
  customerLicenseId: bigint;
  sales?: SaleEntity[];
  customerLicense?: {
    uuid: string;
    name: string;
    document: string;
  };

  constructor(partial: Partial<CustomerEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.sales) {
      this.sales = (partial.sales as unknown as SaleEntity[]).map(
        (customerSale) => new SaleEntity(customerSale),
      );
    }
  }
}
