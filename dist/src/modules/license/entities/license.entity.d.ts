import { BaseEntity } from '../../../common/entities/base.entity';
import { UserEntity } from '../../users/entities/user.entity';
export declare class LicenseEntity extends BaseEntity {
    key: string;
    validityInDays: number;
    expiresAt: Date;
    user?: UserEntity;
    constructor(partial: Partial<LicenseEntity>);
}
