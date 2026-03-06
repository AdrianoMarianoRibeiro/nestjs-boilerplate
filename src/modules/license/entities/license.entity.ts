import { BaseEntity } from '../../../common/entities/base.entity';

export class LicenseEntity extends BaseEntity {
  key: string;
  validityInDays: number;
  expiresAt: Date;
  customerLicenseId: bigint;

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

  // customerLicense é resolvido diretamente nos repositórios via Prisma (include)
}
