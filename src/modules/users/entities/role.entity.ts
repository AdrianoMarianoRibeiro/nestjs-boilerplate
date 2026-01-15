import { BaseEntity } from '../../../common/entities/base.entity';

export class PermissionEntity extends BaseEntity {
  name: string;

  constructor(partial: Partial<PermissionEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}

interface RolePermissionRelation {
  permission: PermissionEntity;
}

export class RoleEntity extends BaseEntity {
  name: string;
  permissions?: PermissionEntity[];

  constructor(partial: Partial<RoleEntity>) {
    super(partial);
    Object.assign(this, partial);
    if (partial.permissions) {
      this.permissions = (
        partial.permissions as unknown as RolePermissionRelation[]
      ).map((rolePermission: RolePermissionRelation) => {
        if (rolePermission.permission) {
          return new PermissionEntity(rolePermission.permission);
        }
        return new PermissionEntity(
          rolePermission as unknown as PermissionEntity,
        );
      });
    }
  }
}
