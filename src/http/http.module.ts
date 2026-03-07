import { Module } from "@nestjs/common";
import { TerminusModule } from "@nestjs/terminus";
import { EnvModule } from "@/common/env/env.module";
import { CryptographyModule } from "@/common/cryptography/cryptography.module";
import { CaslModule } from "@/common/casl/casl.module";
import { DatabaseModule } from "@/database/database.module";
import { AuthModule } from "@/common/auth/auth.module";
import { RedisModule } from "@/common/redis/redis.module";
import { MailModule } from "@/common/mail/mail.module";
import { AuthenticateUseCase } from "@/use-cases/v1/auth/authenticate.use-case";
import { LogoutUseCase } from "@/use-cases/v1/auth/logout.use-case";
import { RefreshTokenUseCase } from "@/use-cases/v1/auth/refresh-token.use-case";
import { RequestPasswordResetUseCase } from "@/use-cases/v1/auth/request-password-reset.use-case";
import { ResetPasswordUseCase } from "@/use-cases/v1/auth/reset-password.use-case";
import { AuthenticateController } from "./controllers/v1/auth/authenticate.controller";
import { LogoutController } from "./controllers/v1/auth/logout.controller";
import { RefreshTokenController } from "./controllers/v1/auth/refresh-token.controller";
import { ForgotPasswordController } from "./controllers/v1/auth/forgot-password.controller";
import { ResetPasswordController } from "./controllers/v1/auth/reset-password.controller";
import { UsersController } from "./controllers/v1/user/users.controller";
import { HealthController } from "./controllers/v1/health/health.controller";
import { PrismaHealthIndicator } from "@/database/prisma.health.indicator";
import { RedisHealthIndicator } from "@/common/redis/redis.health.indicator";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { LoggingInterceptor } from "./interceptors/logging.interceptor";

@Module({
  imports: [
    TerminusModule,
    EnvModule,
    CaslModule,
    CryptographyModule,
    DatabaseModule,
    AuthModule,
    RedisModule,
    MailModule,
  ],
  controllers: [
    AuthenticateController,
    LogoutController,
    RefreshTokenController,
    ForgotPasswordController,
    ResetPasswordController,
    UsersController,
    HealthController,
  ],
  providers: [
    AuthenticateUseCase,
    LogoutUseCase,
    RefreshTokenUseCase,
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
    PrismaHealthIndicator,
    RedisHealthIndicator,
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class HttpModule {}
