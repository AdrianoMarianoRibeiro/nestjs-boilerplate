import { BaseEntity } from '../../../common/entities/base.entity';

export class CategoryEntity extends BaseEntity {
  name: string;

  constructor(partial: Partial<CategoryEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
