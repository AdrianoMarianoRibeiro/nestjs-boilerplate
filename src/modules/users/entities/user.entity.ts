import { BaseEntity } from '../../../common/entities/base.entity';
import { RoleEntity } from './role.entity';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';

interface UserRoleRelation {
  role: RoleEntity;
}

/** Relação usuário–licença (N:N) vinda do Prisma */
interface UserCustomerLicenseRelation {
  customerLicense: Partial<CustomerLicenseEntity> & {
    id?: bigint;
    uuid: string;
  };
}

export class UserEntity extends BaseEntity {
  name: string;
  login: string;
  password?: string;
  isActive: boolean;
  /** Primeira licença (compatibilidade com código que usa uma licença) */
  customerLicenseId?: bigint | null;
  customerLicenseUuid?: string | null;
  customerLicense?: CustomerLicenseEntity;
  /** Todas as licenças do usuário (N licenças) */
  customerLicenses?: CustomerLicenseEntity[];
  roles?: RoleEntity[];

  constructor(partial: Partial<UserEntity>) {
    super(partial);
    Object.assign(this, partial);

    const ucl = (partial as any).userCustomerLicenses as
      | UserCustomerLicenseRelation[]
      | undefined;
    if (ucl?.length) {
      this.customerLicenses = ucl.map(
        (item) => new CustomerLicenseEntity(item.customerLicense),
      );
      const first = this.customerLicenses[0];
      this.customerLicenseId = first.id;
      this.customerLicenseUuid = first.uuid;
      this.customerLicense = first;
    }

    if (partial.customerLicense) {
      this.customerLicense = new CustomerLicenseEntity(partial.customerLicense);
      this.customerLicenseUuid = partial.customerLicense.uuid;
      this.customerLicenseId =
        partial.customerLicense.id ?? this.customerLicenseId;
    }

    if (partial.customerLicenses?.length) {
      this.customerLicenses = partial.customerLicenses.map(
        (cl) => new CustomerLicenseEntity(cl),
      );
      if (!this.customerLicenseId && this.customerLicenses[0]) {
        this.customerLicenseId = this.customerLicenses[0].id;
        this.customerLicenseUuid = this.customerLicenses[0].uuid;
        this.customerLicense = this.customerLicenses[0];
      }
    }

    if (partial.roles) {
      this.roles = (partial.roles as unknown as UserRoleRelation[]).map(
        (userRole: UserRoleRelation) => {
          if (userRole.role) return new RoleEntity(userRole.role);
          return new RoleEntity(userRole as unknown as RoleEntity);
        },
      );
    }
  }

  /** IDs das licenças do usuário (para filtros e validações) */
  get customerLicenseIds(): bigint[] {
    if (this.customerLicenses?.length)
      return this.customerLicenses.map((cl) => cl.id);
    if (this.customerLicenseId != null) return [this.customerLicenseId];
    return [];
  }
}
