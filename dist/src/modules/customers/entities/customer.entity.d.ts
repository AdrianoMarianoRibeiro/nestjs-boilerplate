import { BaseEntity } from '../../../common/entities/base.entity';
import { SaleEntity } from '../../sales/entities/sale.entity';
export declare class CustomerEntity extends BaseEntity {
    name: string;
    phone?: string;
    cpf?: string;
    address?: string;
    sales?: SaleEntity[];
    constructor(partial: Partial<CustomerEntity>);
}
