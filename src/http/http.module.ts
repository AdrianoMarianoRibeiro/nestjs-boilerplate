import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { CryptographyModule } from "@/common/cryptography/cryptography.module";
import { CaslModule } from "@/common/casl/casl.module";
import { DatabaseModule } from "@/database/database.module";
import { AuthModule } from "@/common/auth/auth.module";
import { AuthenticateUseCase } from "@/use-cases/v1/auth/authenticate.use-case";
import { LogoutUseCase } from "@/use-cases/v1/auth/logout.use-case";
import { RefreshTokenUseCase } from "@/use-cases/v1/auth/refresh-token.use-case";
import { AuthenticateController } from "./controllers/v1/auth/authenticate.controller";
import { LogoutController } from "./controllers/v1/auth/logout.controller";
import { RefreshTokenController } from "./controllers/v1/auth/refresh-token.controller";
import { UsersController } from "./controllers/v1/user/users.controller";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { LoggingInterceptor } from "./interceptors/logging.interceptor";

@Module({
  imports: [
    EnvModule,
    CaslModule,
    CryptographyModule,
    DatabaseModule,
    AuthModule,
  ],
  controllers: [
    AuthenticateController,
    LogoutController,
    RefreshTokenController,
    UsersController,
  ],
  providers: [
    AuthenticateUseCase,
    LogoutUseCase,
    RefreshTokenUseCase,
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class HttpModule {}
