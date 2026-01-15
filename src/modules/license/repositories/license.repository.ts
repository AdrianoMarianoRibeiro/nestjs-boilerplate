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
    userId: bigint;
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
      include: { user: true },
    });
    return license ? new LicenseEntity(license) : null;
  }

  async findValidByUserUuid(userUuid: string): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findFirst({
      where: {
        user: { uuid: userUuid },
        expiresAt: { gt: new Date() },
        deletedAt: null,
      },
      orderBy: { expiresAt: 'desc' },
      include: { user: true },
    });
    return license ? new LicenseEntity(license) : null;
  }
}
