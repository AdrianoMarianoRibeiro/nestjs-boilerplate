import { PrismaService } from '../../../common/prisma/prisma.service';
import { SaleEntity } from '../entities/sale.entity';
export declare class SaleRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: {
        customerId: bigint | null;
        userId: bigint;
        cashierSessionId: bigint;
        items: {
            productId: bigint;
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
