import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { CustomersModule } from './modules/customers/customers.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ProductsModule } from './modules/products/products.module';
import { StockModule } from './modules/stock/stock.module';
import { CashierModule } from './modules/cashier/cashier.module';
import { SaleModule } from './modules/sales/sale.module';
import { LicenseModule } from './modules/license/license.module';
import { APP_GUARD } from '@nestjs/core';
import { LicenseGuard } from './common/guards/license.guard';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    CustomersModule,
    CategoriesModule,
    ProductsModule,
    StockModule,
    CashierModule,
    SaleModule,
    LicenseModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: LicenseGuard,
    },
  ],
})
export class AppModule {}
