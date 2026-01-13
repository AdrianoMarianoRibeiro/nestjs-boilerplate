import { BaseEntity } from '../../../common/entities/base.entity';
export declare class CashierSessionEntity extends BaseEntity {
    userId: bigint;
    openingBalance: number;
    closingBalance?: number;
    status: 'OPEN' | 'CLOSED';
    openedAt: Date;
    closedAt?: Date;
    constructor(partial: Partial<CashierSessionEntity>);
}
