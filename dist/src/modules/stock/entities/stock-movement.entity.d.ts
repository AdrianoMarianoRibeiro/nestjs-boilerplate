import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';
export declare class StockMovementEntity extends BaseEntity {
    product?: ProductEntity;
    type: 'IN' | 'OUT';
    quantity: number;
    reason?: string;
    constructor(partial: Partial<StockMovementEntity>);
}
