import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';

export class StockMovementEntity extends BaseEntity {
  product?: ProductEntity;
  productId?: bigint | null;
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
  type: 'IN' | 'OUT';
  quantity: number;
  reason?: string;

  constructor(partial: Partial<StockMovementEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.product) {
      this.product = new ProductEntity(partial.product);
    }
    if (partial.customerLicense) {
      this.customerLicense = new CustomerLicenseEntity(partial.customerLicense);
    }
  }
}
