import { BaseEntity } from '../../../common/entities/base.entity';

export class PermissionEntity extends BaseEntity {
  name: string;

  constructor(partial: Partial<PermissionEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}

export class RoleEntity extends BaseEntity {
  name: string;
  permissions?: PermissionEntity[];

  constructor(partial: Partial<RoleEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.permissions) {
      this.permissions = partial.permissions.map((item: any) => {
        if (item.permission) {
          return new PermissionEntity(item.permission);
        }
        return new PermissionEntity(item);
      });
    }
  }
}
