import { Module } from '@nestjs/common';
import { CustomerDebtController } from './customer-debt.controller';
import { CustomerDebtRepository } from './repositories/customer-debt.repository';
import { FindAllCustomerDebtsUseCase } from './use-cases/find-all-customer-debts.use-case';
import { FindCustomerDebtByUuidUseCase } from './use-cases/find-customer-debt-by-uuid.use-case';
import { PayInstallmentUseCase } from './use-cases/pay-installment.use-case';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [PrismaModule, DashboardModule],
  controllers: [CustomerDebtController],
  providers: [
    CustomerDebtRepository,
    FindAllCustomerDebtsUseCase,
    FindCustomerDebtByUuidUseCase,
    PayInstallmentUseCase,
  ],
  exports: [CustomerDebtRepository],
})
export class CustomerDebtModule {}
