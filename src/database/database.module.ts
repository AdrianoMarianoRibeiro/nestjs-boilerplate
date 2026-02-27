import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { PrismaService } from "./prisma.service";
import { PrismaUsersRepository } from "./repositories/prisma/users.prisma.repository";
import { UsersRepository } from "./repositories/users.repository";

@Module({
  imports: [EnvModule],
  providers: [
    PrismaService,
    { provide: UsersRepository, useClass: PrismaUsersRepository },
  ],
  exports: [PrismaService, UsersRepository],
})
export class DatabaseModule {}
