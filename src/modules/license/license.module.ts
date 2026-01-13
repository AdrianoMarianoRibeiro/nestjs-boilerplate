import { Module } from '@nestjs/common';
import { LicenseController } from './license.controller';
import { LicenseRepository } from './repositories/license.repository';
import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [LicenseController],
  providers: [LicenseRepository, ActivateLicenseUseCase],
  exports: [LicenseRepository],
})
export class LicenseModule {}
