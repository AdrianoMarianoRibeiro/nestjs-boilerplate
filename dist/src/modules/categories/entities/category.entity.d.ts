import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';
export declare class CategoryEntity extends BaseEntity {
    name: string;
    products?: ProductEntity[];
    constructor(partial: Partial<CategoryEntity>);
}
