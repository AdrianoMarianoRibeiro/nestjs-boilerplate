import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { PassportModule } from "@nestjs/passport";
import { EnvModule } from "@/common/env/env.module";
import { RedisModule } from "@/common/redis/redis.module";
import { CryptographyModule } from "../cryptography/cryptography.module";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { JwtStrategy } from "./jwt.strategy";
import { TokenBlacklistService } from "./token-blacklist.service";

@Module({
  imports: [PassportModule, EnvModule, CryptographyModule, RedisModule],
  providers: [
    JwtStrategy,
    TokenBlacklistService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [TokenBlacklistService],
})
export class AuthModule {}
