import { Module } from '@nestjs/common';
import { LicenseController } from './license.controller';
import { LicenseRepository } from './repositories/license.repository';
import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { GetLicenseStatusUseCase } from './use-cases/get-license-status.use-case';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [LicenseController],
  providers: [LicenseRepository, ActivateLicenseUseCase, GetLicenseStatusUseCase],
  exports: [LicenseRepository],
})
export class LicenseModule {}
