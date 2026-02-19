import { Module } from '@nestjs/common';
import { StockController } from './stock.controller';
import { StockRepository } from './repositories/stock.repository';
import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { FindAllStockMovementsUseCase } from './use-cases/find-all-stock-movements.use-case';
import { FindStockMovementsByProductUseCase } from './use-cases/find-stock-movements-by-product.use-case';
import { ProductsModule } from '../products/products.module';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [PrismaModule, ProductsModule, DashboardModule],
  controllers: [StockController],
  providers: [
    StockRepository,
    RegisterStockMovementUseCase,
    FindStockMovementByUuidUseCase,
    FindAllStockMovementsUseCase,
    FindStockMovementsByProductUseCase,
  ],
  exports: [StockRepository, RegisterStockMovementUseCase],
})
export class StockModule {}
