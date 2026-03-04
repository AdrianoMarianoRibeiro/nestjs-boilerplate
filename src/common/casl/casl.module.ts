import { Module } from "@nestjs/common";
import { DatabaseModule } from "@/database/database.module";
import { CaslAbilityFactory } from "./casl-ability.factory";
import { PoliciesGuard } from "./policies.guard";
import { APP_GUARD } from "@nestjs/core";

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: PoliciesGuard,
    },
    CaslAbilityFactory,
  ],
  exports: [CaslAbilityFactory],
})
export class CaslModule {}
