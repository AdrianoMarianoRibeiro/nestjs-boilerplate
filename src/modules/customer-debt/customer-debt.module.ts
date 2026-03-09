import { Module } from '@nestjs/common';
import { CustomerDebtController } from './customer-debt.controller';
import { CustomerDebtRepository } from './repositories/customer-debt.repository';
import { CreateCustomerDebtWithoutSaleUseCase } from './use-cases/create-customer-debt-without-sale.use-case';
import { FindAllCustomerDebtsUseCase } from './use-cases/find-all-customer-debts.use-case';
import { FindAccountsReceivableUseCase } from './use-cases/find-accounts-receivable.use-case';
import { FindCustomerDebtByUuidUseCase } from './use-cases/find-customer-debt-by-uuid.use-case';
import { FindInstallmentsDueNextDaysUseCase } from './use-cases/find-installments-due-next-days.use-case';
import { FindReceivablesByDueDateReportUseCase } from './use-cases/find-receivables-by-due-date-report.use-case';
import { GetPaymentHistoryUseCase } from './use-cases/get-payment-history.use-case';
import { RegisterDebtPaymentUseCase } from './use-cases/register-debt-payment.use-case';
import { RegisterPaymentForCustomerUseCase } from './use-cases/register-payment-for-customer.use-case';
import { PayInstallmentUseCase } from './use-cases/pay-installment.use-case';
import { PayInstallmentBatchUseCase } from './use-cases/pay-installment-batch.use-case';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { CustomersModule } from '../customers/customers.module';

@Module({
  imports: [PrismaModule, DashboardModule, CustomersModule],
  controllers: [CustomerDebtController],
  providers: [
    CustomerDebtRepository,
    CreateCustomerDebtWithoutSaleUseCase,
    FindAllCustomerDebtsUseCase,
    FindAccountsReceivableUseCase,
    FindReceivablesByDueDateReportUseCase,
    FindInstallmentsDueNextDaysUseCase,
    FindCustomerDebtByUuidUseCase,
    GetPaymentHistoryUseCase,
    RegisterDebtPaymentUseCase,
    RegisterPaymentForCustomerUseCase,
    PayInstallmentUseCase,
    PayInstallmentBatchUseCase,
  ],
  exports: [CustomerDebtRepository],
})
export class CustomerDebtModule {}
