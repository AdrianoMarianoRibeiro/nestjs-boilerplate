import { Module } from "@nestjs/common";
import { DatabaseModule } from "@/database/database.module";
import { CaslAbilityFactory } from "./casl-ability.factory";
import { PoliciesGuard } from "./policies.guard";

@Module({
  imports: [DatabaseModule],
  providers: [CaslAbilityFactory, PoliciesGuard],
  exports: [CaslAbilityFactory, PoliciesGuard],
})
export class CaslModule {}
