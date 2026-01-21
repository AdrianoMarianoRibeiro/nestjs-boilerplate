import { BaseEntity } from '../../../common/entities/base.entity';
import { RoleEntity } from './role.entity';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';

interface UserRoleRelation {
  role: RoleEntity;
}

export class UserEntity extends BaseEntity {
  name: string;
  login: string;
  password?: string;
  isActive: boolean;
  customerLicenseId?: bigint | null;
  customerLicenseUuid?: string | null; // UUID para uso na aplicação
  roles?: RoleEntity[];
  customerLicense?: CustomerLicenseEntity;

  constructor(partial: Partial<UserEntity>) {
    super(partial);
    Object.assign(this, partial);

    // Se customerLicense foi incluído, extrair o uuid
    if (partial.customerLicense) {
      this.customerLicense = new CustomerLicenseEntity(partial.customerLicense);
      this.customerLicenseUuid = partial.customerLicense.uuid;
    }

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
