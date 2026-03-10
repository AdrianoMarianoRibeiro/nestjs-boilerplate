import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { CustomersModule } from './modules/customers/customers.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ProductsModule } from './modules/products/products.module';
import { FilesModule } from './modules/files/files.module';
import { StockModule } from './modules/stock/stock.module';
import { CashierModule } from './modules/cashier/cashier.module';
import { SaleModule } from './modules/sales/sale.module';
import { LicenseModule } from './modules/license/license.module';
import { CustomerLicenseModule } from './modules/customer-license/customer-license.module';
import { CustomerDebtModule } from './modules/customer-debt/customer-debt.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HealthModule } from './modules/health/health.module';
import { APP_GUARD } from '@nestjs/core';
import { LicenseGuard } from './common/guards/license.guard';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { JwtBlacklistGuard } from './common/guards/jwt-blacklist.guard';
import { RolesGuard } from './common/guards/roles.guard';
// import { ThrottlerModule } from '@nestjs/throttler';
// import { ThrottlerProxyGuard } from './common/guards/throttler-proxy.guard';
import { validateEnvironmentVariables } from './common/config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironmentVariables,
    }),
    // ThrottlerModule.forRootAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    //   useFactory: (config: ConfigService) => {
    //     const isDevelopment = config.get<string>('NODE_ENV') === 'development';

    //     return {
    //       throttlers: [
    //         {
    //           name: 'global',
    //           ttl: config.get<number>('RATE_LIMIT_TTL', 60000), // 1 minuto
    //           limit: config.get<number>('RATE_LIMIT_LIMIT', 100), // 60 requisições
    //           blockDuration: 900000, // Bloquear por 15 minutos
    //         },
    //         {
    //           name: 'auth',
    //           ttl: config.get<number>('RATE_LIMIT_AUTH_TTL', 900000), // 15 minutos
    //           limit: config.get<number>('RATE_LIMIT_AUTH_LIMIT', 10), // 5 tentativas
    //           blockDuration: 900000, // Bloquear por 15 minutos
    //         },
    //         {
    //           name: 'upload',
    //           ttl: config.get<number>('RATE_LIMIT_UPLOAD_TTL', 3600000), // 1 hora
    //           limit: config.get<number>('RATE_LIMIT_UPLOAD_LIMIT', 100), // 5 uploads
    //           blockDuration: 1800000, // Bloquear por 30 minutos
    //         },
    //       ],
    //       skipIf: (context: any) => {
    //         // Em desenvolvimento, desabilitar rate limit
    //         if (isDevelopment) {
    //           return true;
    //         }
    //         // Ignorar health checks
    //         const request = context.switchToHttp().getRequest();
    //         return (
    //           request.url === '/health' ||
    //           request.url === '/api/v1/health' ||
    //           request.url?.includes('health')
    //         );
    //       },
    //     };
    //   },
    // }),
    PrismaModule,
    AuthModule,
    HealthModule,
    FilesModule,
    UsersModule,
    CustomersModule,
    CategoriesModule,
    ProductsModule,
    StockModule,
    CashierModule,
    SaleModule,
    CustomerDebtModule,
    DashboardModule,
    LicenseModule,
    CustomerLicenseModule,
  ],
  controllers: [],
  providers: [
    // {
    //   provide: APP_GUARD,
    //   useClass: ThrottlerProxyGuard,
    // },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtBlacklistGuard, // Verificar blacklist após validar JWT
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
