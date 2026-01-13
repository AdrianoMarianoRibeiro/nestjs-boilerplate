import { PrismaService } from '../../../common/prisma/prisma.service';
import { StockMovementEntity } from '../entities/stock-movement.entity';
export declare class StockRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: {
        productId: string;
        type: 'IN' | 'OUT';
        quantity: number;
        reason?: string;
    }): Promise<StockMovementEntity>;
    findByProductUuid(productUuid: string): Promise<StockMovementEntity[]>;
    findAll(): Promise<StockMovementEntity[]>;
    findByUuid(uuid: string): Promise<StockMovementEntity | null>;
    delete(uuid: string): Promise<void>;
}
