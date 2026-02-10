import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { LicenseModule } from '../license/license.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { BcryptService } from './service/bcrypt.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LoginUseCase } from './use-cases/login.use-case';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case';
import { ValidateUserUseCase } from './use-cases/validate-user.use-case';

@Module({
  imports: [
    UsersModule,
    LicenseModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'secretKey',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '8d',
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
    BcryptService,
  ],
  exports: [BcryptService],
})
export class AuthModule {}
