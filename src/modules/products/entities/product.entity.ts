import { BaseEntity } from '../../../common/entities/base.entity';
import { FileProductEntity } from './file-product.entity';

export class ProductEntity extends BaseEntity {
  name: string;
  salePrice: number;
  costPrice: number;
  status: 'ACTIVE' | 'INACTIVE';
  categoryId: bigint;
  stockQuantity: number;
  internalCode?: string;
  barcode?: string;
  files?: FileProductEntity[];

  constructor(partial: Partial<ProductEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
