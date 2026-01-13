import { BaseEntity } from '../../../common/entities/base.entity';

export class StockMovementEntity extends BaseEntity {
  productId: bigint;
  type: 'IN' | 'OUT';
  quantity: number;
  reason?: string;

  constructor(partial: Partial<StockMovementEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
