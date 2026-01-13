import { BaseEntity } from '../../../common/entities/base.entity';

export class LicenseEntity extends BaseEntity {
  key: string;
  validityInDays: number;
  expiresAt: Date;

  constructor(partial: Partial<LicenseEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
