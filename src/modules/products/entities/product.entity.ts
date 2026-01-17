import { BaseEntity } from '../../../common/entities/base.entity';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { FileProductEntity } from './file-product.entity';

export class ProductEntity extends BaseEntity {
  name: string;
  salePrice: number;
  costPrice: number;
  status: 'ACTIVE' | 'INACTIVE';
  category?: CategoryEntity;
  categoryId?: bigint | null;
  stockQuantity: number;
  internalCode?: string | null;
  barcode?: string | null;
  files?: FileProductEntity[];

  constructor(partial: Partial<ProductEntity>) {
    super(partial);
    Object.assign(this, partial);
    this.internalCode = partial.internalCode ?? undefined;
    this.barcode = partial.barcode ?? undefined;
    if (partial.category) {
      this.category = new CategoryEntity(partial.category);
    }
    if (partial.files) {
      this.files = (partial.files as unknown as FileProductEntity[]).map(
        (productFile) => new FileProductEntity(productFile),
      );
    }
  }
}
