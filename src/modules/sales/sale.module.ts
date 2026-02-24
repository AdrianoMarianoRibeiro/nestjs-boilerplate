import { Module } from '@nestjs/common';
import { SaleController } from './sale.controller';
import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { FindAllSalesUseCase } from './use-cases/find-all-sales.use-case';
import { CancelSaleUseCase } from './use-cases/cancel-sale.use-case';
import { FindPaymentMethodsUseCase } from './use-cases/find-payment-methods.use-case';
import { SaleRepository } from './repositories/sale.repository';
import { ProductsModule } from '../products/products.module';
import { CashierModule } from '../cashier/cashier.module';
import { StockModule } from '../stock/stock.module';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { CustomersModule } from '../customers/customers.module';
import { CustomerDebtModule } from '../customer-debt/customer-debt.module';
import { DashboardModule } from '../dashboard/dashboard.module';

@Module({
  imports: [
    PrismaModule,
    ProductsModule,
    CashierModule,
    StockModule,
    CustomersModule,
    CustomerDebtModule,
    DashboardModule,
  ],
  controllers: [SaleController],
  providers: [
    ExecuteSaleUseCase,
    CancelSaleUseCase,
    GenerateReceiptUseCase,
    FindSaleByUuidUseCase,
    FindAllSalesUseCase,
    FindPaymentMethodsUseCase,
    SaleRepository,
  ],
  exports: [SaleRepository],
})
export class SaleModule {}
