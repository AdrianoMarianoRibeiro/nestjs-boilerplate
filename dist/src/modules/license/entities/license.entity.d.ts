import { BaseEntity } from '../../../common/entities/base.entity';
export declare class LicenseEntity extends BaseEntity {
    key: string;
    validityInDays: number;
    expiresAt: Date;
    constructor(partial: Partial<LicenseEntity>);
}
