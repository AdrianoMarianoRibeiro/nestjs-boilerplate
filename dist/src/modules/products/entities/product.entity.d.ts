import { BaseEntity } from '../../../common/entities/base.entity';
export declare class ProductEntity extends BaseEntity {
    name: string;
    salePrice: number;
    costPrice: number;
    status: 'ACTIVE' | 'INACTIVE';
    categoryId: bigint;
    stockQuantity: number;
    internalCode?: string;
    barcode?: string;
    constructor(partial: Partial<ProductEntity>);
}
