import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { RedisModule } from "@/common/redis/redis.module";
import { PrismaService } from "./prisma.service";
import { PasswordResetTokenStore } from "./stores/password-reset-token.store";
import { RedisPasswordResetTokenStore } from "./stores/redis/redis-password-reset-token.store";
import { PrismaUsersRepository } from "./repositories/prisma/users.prisma.repository";
import { UsersRepository } from "./repositories/users.repository";

@Module({
  imports: [EnvModule, RedisModule],
  providers: [
    PrismaService,
    { provide: UsersRepository, useClass: PrismaUsersRepository },
    {
      provide: PasswordResetTokenStore,
      useClass: RedisPasswordResetTokenStore,
    },
  ],
  exports: [PrismaService, UsersRepository, PasswordResetTokenStore],
})
export class DatabaseModule {}
