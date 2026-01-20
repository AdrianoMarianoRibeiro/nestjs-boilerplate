import { BaseEntity } from '../../../common/entities/base.entity';

export class LicenseEntity extends BaseEntity {
  key: string;
  validityInDays: number;
  expiresAt: Date;
  customerLicenseId: bigint;
  customerLicense?: {
    uuid: string;
    name: string;
    document: string;
  };

  constructor(partial: Partial<LicenseEntity>) {
    super(partial);
    Object.assign(this, partial);
  }

  get isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  get isValid(): boolean {
    return !this.isExpired && !this.deletedAt;
  }
}
