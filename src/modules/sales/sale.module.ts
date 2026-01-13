import { Module } from '@nestjs/common';
import { SaleController } from './sale.controller';
import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { SaleRepository } from './repositories/sale.repository';
import { ProductsModule } from '../products/products.module';
import { CashierModule } from '../cashier/cashier.module';
import { StockModule } from '../stock/stock.module';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule, ProductsModule, CashierModule, StockModule],
  controllers: [SaleController],
  providers: [
    ExecuteSaleUseCase,
    GenerateReceiptUseCase,
    FindSaleByUuidUseCase,
    SaleRepository,
  ],
  exports: [SaleRepository],
})
export class SaleModule {}
