import { BaseEntity } from '../../../common/entities/base.entity';
import { RoleEntity } from './role.entity';

export class UserEntity extends BaseEntity {
  name: string;
  login: string;
  password?: string;
  roles?: RoleEntity[];

  constructor(partial: Partial<UserEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.roles) {
      this.roles = partial.roles.map((item: any) => {
        if (item.role) {
          return new RoleEntity(item.role);
        }
        return new RoleEntity(item);
      });
    }
  }
}
