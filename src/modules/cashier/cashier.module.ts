import { Module } from '@nestjs/common';
import { CashierController } from './cashier.controller';
import { CashierRepository } from './repositories/cashier.repository';
import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';
import { FindCashierSessionByUuidUseCase } from './use-cases/find-cashier-session-by-uuid.use-case';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [PrismaModule, UsersModule],
  controllers: [CashierController],
  providers: [
    CashierRepository,
    OpenCashierUseCase,
    CloseCashierUseCase,
    FindCashierSessionByUuidUseCase,
  ],
  exports: [CashierRepository],
})
export class CashierModule {}
