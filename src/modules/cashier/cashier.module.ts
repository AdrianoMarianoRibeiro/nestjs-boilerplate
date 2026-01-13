import { Module } from '@nestjs/common';
import { CashierController } from './cashier.controller';
import { CashierRepository } from './repositories/cashier.repository';
import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';

@Module({
  controllers: [CashierController],
  providers: [CashierRepository, OpenCashierUseCase, CloseCashierUseCase],
  exports: [CashierRepository],
})
export class CashierModule {}
