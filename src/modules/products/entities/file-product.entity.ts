import { BaseEntity } from '../../../common/entities/base.entity';

export class FileProductEntity extends BaseEntity {
  path: string;
  productId: bigint;

  constructor(partial: Partial<FileProductEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
