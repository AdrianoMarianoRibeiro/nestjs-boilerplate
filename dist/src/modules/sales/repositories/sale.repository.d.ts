import { PrismaService } from '../../../common/prisma/prisma.service';
import { SaleEntity } from '../entities/sale.entity';
export declare class SaleRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: {
        customerUuid: string | null;
        userUuid: string;
        cashierSessionUuid: string;
        items: {
            productUuid: string;
            quantity: number;
            price: number;
        }[];
        payments: {
            method: string;
            amount: number;
            installments?: number;
        }[];
        totalValue: number;
    }): Promise<SaleEntity>;
    findAll(): Promise<SaleEntity[]>;
    findByUuid(uuid: string): Promise<SaleEntity | null>;
    delete(uuid: string): Promise<void>;
}
