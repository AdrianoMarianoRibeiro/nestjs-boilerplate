import { BaseEntity } from '../../../common/entities/base.entity';
import { UserEntity } from '../../users/entities/user.entity';

export class LicenseEntity extends BaseEntity {
  key: string;
  validityInDays: number;
  expiresAt: Date;
  user?: UserEntity;

  constructor(partial: Partial<LicenseEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.user) {
      this.user = new UserEntity(partial.user);
    }
  }
}
