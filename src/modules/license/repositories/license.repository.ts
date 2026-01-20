import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { LicenseEntity } from '../entities/license.entity';

@Injectable()
export class LicenseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async activate(data: {
    key: string;
    validityInDays: number;
    expiresAt: Date;
    customerLicenseId: bigint;
  }): Promise<LicenseEntity> {
    const license = await this.prisma.license.create({
      data,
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

  async findValidByUserUuid(userUuid: string): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findFirst({
      where: {
        customerLicense: {
          users: {
            some: {
              uuid: userUuid,
              deletedAt: null,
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
}
