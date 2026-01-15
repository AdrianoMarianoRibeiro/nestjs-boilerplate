import { BaseEntity } from '../../../common/entities/base.entity';
import { CategoryEntity } from '../../categories/entities/category.entity';
import { FileProductEntity } from './file-product.entity';
export declare class ProductEntity extends BaseEntity {
    name: string;
    salePrice: number;
    costPrice: number;
    status: 'ACTIVE' | 'INACTIVE';
    category?: CategoryEntity;
    stockQuantity: number;
    internalCode?: string | null;
    barcode?: string | null;
    files?: FileProductEntity[];
    constructor(partial: Partial<ProductEntity>);
}
