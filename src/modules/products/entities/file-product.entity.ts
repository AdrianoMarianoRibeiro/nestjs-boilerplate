import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from './product.entity';

export class FileProductEntity extends BaseEntity {
  path: string;
  url?: string; // URL pública gerada dinamicamente (opcional)
  product?: ProductEntity;

  constructor(partial: Partial<FileProductEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.product) {
      this.product = new ProductEntity(partial.product);
    }
  }
}
