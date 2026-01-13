import { Injectable } from '@nestjs/common';
import { LicenseRepository } from '../repositories/license.repository';
import { ActivateLicenseDto } from '../dto/activate-license.dto';
import { LicenseEntity } from '../entities/license.entity';

@Injectable()
export class ActivateLicenseUseCase {
  constructor(private readonly licenseRepository: LicenseRepository) {}

  async execute(dto: ActivateLicenseDto): Promise<LicenseEntity> {
    return this.licenseRepository.activate(dto);
  }
}
