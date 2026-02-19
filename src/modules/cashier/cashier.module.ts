import { Module } from '@nestjs/common';
import { CashierController } from './cashier.controller';
import { CashierRepository } from './repositories/cashier.repository';
import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';
import { FindCashierSessionByUuidUseCase } from './use-cases/find-cashier-session-by-uuid.use-case';
import { FindAllCashierSessionsUseCase } from './use-cases/find-all-cashier-sessions.use-case';
import { CashierSessionSummaryUseCase } from './use-cases/cashier-session-summary.use-case';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [PrismaModule, DashboardModule],
  controllers: [CashierController],
  providers: [
    CashierRepository,
    OpenCashierUseCase,
    CloseCashierUseCase,
    FindCashierSessionByUuidUseCase,
    FindAllCashierSessionsUseCase,
    CashierSessionSummaryUseCase,
  ],
  exports: [CashierRepository],
})
export class CashierModule {}
