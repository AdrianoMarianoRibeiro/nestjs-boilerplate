import { BaseEntity } from '../../../common/entities/base.entity';

export class ProductEntity extends BaseEntity {
  name: string;
  salePrice: number;
  costPrice: number;
  status: 'ACTIVE' | 'INACTIVE';
  categoryId: bigint;
  stockQuantity: number;
  internalCode?: string;
  barcode?: string;

  constructor(partial: Partial<ProductEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
