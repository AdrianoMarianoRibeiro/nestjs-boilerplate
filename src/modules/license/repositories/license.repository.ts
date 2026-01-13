import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { LicenseEntity } from '../entities/license.entity';
import { generateUuidV7 } from '../../../common/utils/uuid.util';

@Injectable()
export class LicenseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async activate(data: {
    key: string;
    validityInDays: number;
  }): Promise<LicenseEntity> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + data.validityInDays);

    const license = await this.prisma.license.create({
      data: {
        key: data.key,
        validityInDays: data.validityInDays,
        expiresAt,
        uuid: generateUuidV7(),
      },
    });
    return new LicenseEntity(license);
  }

  async findLatest(): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findFirst({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return license ? new LicenseEntity(license) : null;
  }

  async findByUuid(uuid: string): Promise<LicenseEntity | null> {
    const license = await this.prisma.license.findUnique({
      where: { uuid, deletedAt: null },
    });
    return license ? new LicenseEntity(license) : null;
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.license.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
