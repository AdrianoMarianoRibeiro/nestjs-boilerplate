import { Module } from '@nestjs/common';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { DashboardController } from './dashboard.controller';
import { DashboardSummaryRepository } from './repositories/dashboard-summary.repository';
import { DashboardTransactionRepository } from './repositories/dashboard-transaction.repository';
import { UpsertDashboardSummaryUseCase } from './use-cases/upsert-dashboard-summary.use-case';
import { RecordDashboardTransactionUseCase } from './use-cases/record-dashboard-transaction.use-case';
import { GetDashboardSummaryUseCase } from './use-cases/get-dashboard-summary.use-case';
import { GetDashboardTransactionsUseCase } from './use-cases/get-dashboard-transactions.use-case';
import { GetDashboardSalesByPeriodUseCase } from './use-cases/get-dashboard-sales-by-period.use-case';
import { GetSalesReportUseCase } from './use-cases/get-sales-report.use-case';
import { SaleRepository } from '../sales/repositories/sale.repository';

@Module({
  imports: [PrismaModule, UsersModule],
  controllers: [DashboardController],
  providers: [
    DashboardSummaryRepository,
    DashboardTransactionRepository,
    SaleRepository,
    UpsertDashboardSummaryUseCase,
    RecordDashboardTransactionUseCase,
    GetDashboardSummaryUseCase,
    GetDashboardTransactionsUseCase,
    GetDashboardSalesByPeriodUseCase,
    GetSalesReportUseCase,
  ],
  exports: [UpsertDashboardSummaryUseCase, RecordDashboardTransactionUseCase],
})
export class DashboardModule {}
