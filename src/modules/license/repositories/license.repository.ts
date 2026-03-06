import { Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { LicenseEntity } from '../entities/license.entity';

@Injectable()
export class LicenseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async activate(data: {
    key: string;
    validityInDays: number;
    expiresAt: Date;
    customerLicenseId: string; // UUID
  }): Promise<LicenseEntity> {
    // Find the customer license by UUID to get the ID
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid: data.customerLicenseId },
    });

    if (!customerLicense) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Licença não encontrada`,
      });
    }

    const license = await this.prisma.license.create({
      data: {
        key: data.key,
        validityInDays: data.validityInDays,
        expiresAt: data.expiresAt,
        customerLicenseId: customerLicense.id,
      },
    });
    return new LicenseEntity(license);
  }

  async findLatest(): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findFirst({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { customerLicense: true },
    });
    return license ? new LicenseEntity(license) : null;
  }

  async findByCustomerLicenseId(
    customerLicenseId: bigint,
  ): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findFirst({
      where: { customerLicenseId, deletedAt: null },
      orderBy: { expiresAt: 'desc' },
      include: { customerLicense: true },
    });
    return license ? new LicenseEntity(license) : null;
  }

  async findValidByUserUuid(userUuid: string): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findFirst({
      where: {
        customerLicense: {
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
        expiresAt: { gt: new Date() },
        deletedAt: null,
      },
      orderBy: { expiresAt: 'desc' },
      include: { customerLicense: true },
    });
    return license ? new LicenseEntity(license) : null;
  }

  async getLicensesByUserUuid(userUuid: string): Promise<LicenseEntity[]> {
    const licenses = await this.prisma.license.findMany({
      where: {
        customerLicense: {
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
        expiresAt: { gt: new Date() },
        deletedAt: null,
      },
      orderBy: { expiresAt: 'desc' },
      include: { customerLicense: true },
    });
    return licenses.map((license) => new LicenseEntity(license));
  }
}
