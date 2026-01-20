import { BaseEntity } from '../../../common/entities/base.entity';
import { UserEntity } from '../../users/entities/user.entity';

export class CustomerLicenseEntity extends BaseEntity {
  name: string;
  document: string;
  users?: UserEntity[];
  licenses?: {
    uuid: string;
    key: string;
    validityInDays: number;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
  }[];

  constructor(partial: Partial<CustomerLicenseEntity>) {
    super(partial);
    Object.assign(this, partial);

    if (partial.users) {
      this.users = partial.users.map((user) => new UserEntity(user));
    }
  }

  get hasValidLicense(): boolean {
    const hasLicenses = this.licenses && this.licenses.length > 0;
    if (!hasLicenses) return false;

    const validLicense = this.licenses!.find((license) => {
      const isNotDeleted = !license.deletedAt;
      const isNotExpired = new Date() <= license.expiresAt;
      return isNotDeleted && isNotExpired;
    });

    return validLicense ? true : false;
  }
}
