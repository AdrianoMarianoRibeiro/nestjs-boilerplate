import { BaseEntity } from '../../../common/entities/base.entity';

export class UserEntity extends BaseEntity {
  name: string;
  login: string;
  password?: string;
  role: 'ADMIN' | 'OPERATOR';

  constructor(partial: Partial<UserEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
