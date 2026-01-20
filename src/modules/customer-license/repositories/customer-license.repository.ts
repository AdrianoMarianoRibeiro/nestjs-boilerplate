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

  async findByUserUuid(
    userUuid: string,
  ): Promise<CustomerLicenseEntity | null> {
    const customerLicense = await this.prisma.customerLicense.findFirst({
      where: {
        users: {
          some: {
            uuid: userUuid,
            deletedAt: null,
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
    return customerLicense ? new CustomerLicenseEntity(customerLicense) : null;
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
