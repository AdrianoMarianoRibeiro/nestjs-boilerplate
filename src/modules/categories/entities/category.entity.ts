import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';

export class CategoryEntity extends BaseEntity {
  name: string;
  products?: ProductEntity[];

  constructor(partial: Partial<CategoryEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.products) {
      this.products = (partial.products as unknown as ProductEntity[]).map(
        (categoryProduct) => new ProductEntity(categoryProduct),
      );
    }
  }
}
