import { PrismaPg } from "@prisma/adapter-pg";
import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { EnvService } from "@/common/env/env.service";
import { PrismaClient } from "./generated/prisma/client";
import { createAuditExtension } from "./audit/audit.extension";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(env: EnvService) {
    const connectionString = env.get("DATABASE_URL");
    const adapter = new PrismaPg({ connectionString });

    super({
      adapter,
      log: ["warn", "error"],
    });

    return this.$extends(
      createAuditExtension(this),
    ) as unknown as PrismaService;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
