import { BaseEntity } from '../../../common/entities/base.entity';
import { RoleEntity } from './role.entity';

interface UserRoleRelation {
  role: RoleEntity;
}

export class UserEntity extends BaseEntity {
  name: string;
  login: string;
  password?: string;
  roles?: RoleEntity[];

  constructor(partial: Partial<UserEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.roles) {
      this.roles = (partial.roles as unknown as UserRoleRelation[]).map(
        (userRole: UserRoleRelation) => {
          if (userRole.role) {
            return new RoleEntity(userRole.role);
          }
          return new RoleEntity(userRole as unknown as RoleEntity);
        },
      );
    }
  }
}
