import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';

export class CategoryEntity extends BaseEntity {
  name: string;
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
  products?: ProductEntity[];

  constructor(partial: Partial<CategoryEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.customerLicense) {
      this.customerLicense = new CustomerLicenseEntity(partial.customerLicense);
    }
    if (partial.products) {
      this.products = (partial.products as unknown as ProductEntity[]).map(
        (categoryProduct) => new ProductEntity(categoryProduct),
      );
    }
  }
}
