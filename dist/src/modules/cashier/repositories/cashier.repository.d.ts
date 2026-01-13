import { PrismaService } from '../../../common/prisma/prisma.service';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
export declare class CashierRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: {
        userId: bigint;
        openingBalance: number;
    }): Promise<CashierSessionEntity>;
    findActiveSession(userId: bigint): Promise<CashierSessionEntity | null>;
    findActiveSessionByUserUuid(userUuid: string): Promise<CashierSessionEntity | null>;
    update(uuid: string, data: Partial<CashierSessionEntity>): Promise<CashierSessionEntity>;
    findByUuid(uuid: string): Promise<CashierSessionEntity | null>;
    delete(uuid: string): Promise<void>;
}
