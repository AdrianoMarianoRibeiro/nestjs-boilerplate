import { Module } from '@nestjs/common';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { CustomerLicenseRepository } from './repositories/customer-license.repository';
import { CreateCustomerLicenseUseCase } from './use-cases/create-customer-license.use-case';
import { FindCustomerLicenseByUuidUseCase } from './use-cases/find-customer-license-by-uuid.use-case';
import { FindMyLicensesUseCase } from './use-cases/find-my-licenses.use-case';
import { UpdateCustomerLicenseUseCase } from './use-cases/update-customer-license.use-case';
import { DeleteCustomerLicenseUseCase } from './use-cases/delete-customer-license.use-case';
import { CustomerLicenseController } from './customer-license.controller';

@Module({
  imports: [PrismaModule],
  controllers: [CustomerLicenseController],
  providers: [
    CustomerLicenseRepository,
    CreateCustomerLicenseUseCase,
    FindCustomerLicenseByUuidUseCase,
    FindMyLicensesUseCase,
    UpdateCustomerLicenseUseCase,
    DeleteCustomerLicenseUseCase,
  ],
  exports: [CustomerLicenseRepository],
})
export class CustomerLicenseModule {}
