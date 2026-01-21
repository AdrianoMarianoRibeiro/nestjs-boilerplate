import { Injectable } from '@nestjs/common';
import { LicenseRepository } from '../repositories/license.repository';
import { ActivateLicenseDto } from '../dto/activate-license.dto';
import { LicenseEntity } from '../entities/license.entity';

@Injectable()
export class ActivateLicenseUseCase {
  constructor(private readonly licenseRepository: LicenseRepository) {}

  async execute(dto: ActivateLicenseDto): Promise<LicenseEntity> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + dto.validityInDays);

    return this.licenseRepository.activate({
      ...dto,
      expiresAt,
      customerLicenseId: dto.customerLicenseId, // Already a UUID string
    });
  }
}
