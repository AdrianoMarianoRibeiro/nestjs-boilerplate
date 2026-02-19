import { Module } from '@nestjs/common';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { DashboardController } from './dashboard.controller';
import { DashboardSummaryRepository } from './repositories/dashboard-summary.repository';
import { DashboardTransactionRepository } from './repositories/dashboard-transaction.repository';
import { UpsertDashboardSummaryUseCase } from './use-cases/upsert-dashboard-summary.use-case';
import { RecordDashboardTransactionUseCase } from './use-cases/record-dashboard-transaction.use-case';
import { GetDashboardSummaryUseCase } from './use-cases/get-dashboard-summary.use-case';
import { GetDashboardTransactionsUseCase } from './use-cases/get-dashboard-transactions.use-case';

@Module({
  imports: [PrismaModule],
  controllers: [DashboardController],
  providers: [
    DashboardSummaryRepository,
    DashboardTransactionRepository,
    UpsertDashboardSummaryUseCase,
    RecordDashboardTransactionUseCase,
    GetDashboardSummaryUseCase,
    GetDashboardTransactionsUseCase,
  ],
  exports: [
    UpsertDashboardSummaryUseCase,
    RecordDashboardTransactionUseCase,
  ],
})
export class DashboardModule {}
