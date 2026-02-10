import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { CustomersModule } from './modules/customers/customers.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ProductsModule } from './modules/products/products.module';
import { StockModule } from './modules/stock/stock.module';
import { CashierModule } from './modules/cashier/cashier.module';
import { SaleModule } from './modules/sales/sale.module';
import { LicenseModule } from './modules/license/license.module';
import { CustomerLicenseModule } from './modules/customer-license/customer-license.module';
import { HealthModule } from './modules/health/health.module';
import { APP_GUARD } from '@nestjs/core';
import { LicenseGuard } from './common/guards/license.guard';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        // {
        //   ttl: config.get('THROTTLE_TTL', 60000),
        //   limit: config.get('THROTTLE_LIMIT', 10),
        // },
      ],
    }),
    PrismaModule,
    AuthModule,
    HealthModule,
    UsersModule,
    CustomersModule,
    CategoriesModule,
    ProductsModule,
    StockModule,
    CashierModule,
    SaleModule,
    LicenseModule,
    CustomerLicenseModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: LicenseGuard,
    },
  ],
})
export class AppModule {}
