import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { PrismaService } from "./prisma.service";
import { UsersRepository } from "./repositories/users.repository";

@Module({
  imports: [EnvModule],
  providers: [PrismaService, UsersRepository],
  exports: [PrismaService, UsersRepository],
})
export class DatabaseModule {}
