import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';

export class StockMovementEntity extends BaseEntity {
  product?: ProductEntity;
  productId?: bigint | null;
  type: 'IN' | 'OUT';
  quantity: number;
  reason?: string;

  constructor(partial: Partial<StockMovementEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.product) {
      this.product = new ProductEntity(partial.product);
    }
  }
}
