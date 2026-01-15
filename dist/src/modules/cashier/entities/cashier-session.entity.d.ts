import { BaseEntity } from '../../../common/entities/base.entity';
import { UserEntity } from '../../users/entities/user.entity';
export declare class CashierSessionEntity extends BaseEntity {
    user?: UserEntity;
    openingBalance: number;
    closingBalance?: number;
    status: 'OPEN' | 'CLOSED';
    openedAt: Date;
    closedAt?: Date;
    constructor(partial: Partial<CashierSessionEntity>);
}
