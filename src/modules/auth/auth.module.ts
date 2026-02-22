import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { LicenseModule } from '../license/license.module';
import { UsersModule } from '../users/users.module';
import { CashierModule } from '../cashier/cashier.module';
import { AuthController } from './auth.controller';
import { BcryptService } from './service/bcrypt.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LoginUseCase } from './use-cases/login.use-case';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case';
import { ValidateUserUseCase } from './use-cases/validate-user.use-case';
import { LogoutUseCase } from './use-cases/logout.use-case';
import { TokenBlacklistRepository } from './repositories/token-blacklist.repository';
import { CleanupExpiredTokensService } from './services/cleanup-expired-tokens.service';
import { JwtBlacklistGuard } from '../../common/guards/jwt-blacklist.guard';

@Module({
  imports: [
    PrismaModule, // Para TokenBlacklistRepository
    UsersModule,
    LicenseModule,
    CashierModule,
    PassportModule,
    ScheduleModule.forRoot(), // Para suportar cron jobs
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'secretKey',
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRES_IN') ||
            '8d') as any,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    JwtStrategy,
    ValidateUserUseCase,
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    BcryptService,
    TokenBlacklistRepository,
    CleanupExpiredTokensService,
    JwtBlacklistGuard,
  ],
  exports: [BcryptService, JwtBlacklistGuard, TokenBlacklistRepository],
})
export class AuthModule {}
