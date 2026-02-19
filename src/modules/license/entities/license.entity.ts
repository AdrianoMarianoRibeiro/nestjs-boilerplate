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

  get daysUntilExpiry(): number {
    const diffMs = this.expiresAt.getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  get isExpiringSoon(): boolean {
    return !this.isExpired && this.daysUntilExpiry <= 30;
  }
}
