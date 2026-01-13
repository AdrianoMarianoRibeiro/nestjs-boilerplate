import { PrismaService } from '../../../common/prisma/prisma.service';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
export declare class CashierRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: {
        userUuid: string;
        openingBalance: number;
    }): Promise<CashierSessionEntity>;
    findActiveSession(userUuid: string): Promise<CashierSessionEntity | null>;
    update(uuid: string, data: Partial<CashierSessionEntity>): Promise<CashierSessionEntity>;
    findByUuid(uuid: string): Promise<CashierSessionEntity | null>;
    delete(uuid: string): Promise<void>;
}
