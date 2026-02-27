import { Module } from "@nestjs/common";
import { CaslAbilityFactory } from "./casl-ability.factory";
import { PoliciesGuard } from "./policies.guard";
import { PrismaService } from "src/database/prisma.service";

@Module({
  providers: [CaslAbilityFactory, PoliciesGuard, PrismaService],
  exports: [CaslAbilityFactory, PoliciesGuard],
})
export class CaslModule {}
