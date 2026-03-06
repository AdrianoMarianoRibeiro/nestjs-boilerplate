import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerLicenseEntity } from '../entities/customer-license.entity';

@Injectable()
export class CustomerLicenseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    name: string;
    document: string;
  }): Promise<CustomerLicenseEntity> {
    const customerLicense = await this.prisma.customerLicense.create({
      data,
    });
    return new CustomerLicenseEntity(customerLicense);
  }

  async findByUuid(uuid: string): Promise<CustomerLicenseEntity | null> {
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid, deletedAt: null },
      include: {
        licenses: {
          where: { deletedAt: null },
          orderBy: { expiresAt: 'desc' },
        },
      },
    });
    return customerLicense ? new CustomerLicenseEntity(customerLicense) : null;
  }

  /** Retorna a primeira licença do usuário (compatibilidade) */
  async findByUserUuid(
    userUuid: string,
  ): Promise<CustomerLicenseEntity | null> {
    const first = await this.findManyByUserUuid(userUuid);
    return first.length > 0 ? first[0] : null;
  }

  /** Retorna todas as licenças do usuário (N licenças) */
  async findManyByUserUuid(userUuid: string): Promise<CustomerLicenseEntity[]> {
    const customerLicenses = await this.prisma.customerLicense.findMany({
      where: {
        userCustomerLicenses: {
          some: {
            user: {
              uuid: userUuid,
              deletedAt: null,
            },
          },
        },
        deletedAt: null,
      },
      include: {
        licenses: {
          where: { deletedAt: null },
          orderBy: { expiresAt: 'desc' },
        },
      },
    });
    return customerLicenses.map((cl) => new CustomerLicenseEntity(cl));
  }

  async update(
    uuid: string,
    data: Partial<{
      name: string;
      document: string;
    }>,
  ): Promise<CustomerLicenseEntity> {
    const customerLicense = await this.prisma.customerLicense.update({
      where: { uuid },
      data,
    });
    return new CustomerLicenseEntity(customerLicense);
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.customerLicense.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
