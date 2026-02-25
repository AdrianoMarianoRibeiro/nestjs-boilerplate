import { SetMetadata } from '@nestjs/common';
import type { AppAbility } from './app-ability';
import type { UserPayload } from '@/common/auth/jwt.strategy';

export const CHECK_POLICIES_KEY = 'CHECK_POLICIES';
export const REQUIRE_ABILITY_KEY = 'REQUIRE_ABILITY';

export type PolicyHandler = (
  ability: AppAbility,
  user?: UserPayload,
) => boolean;

export type RequireAbilityPayload = {
  action: Parameters<AppAbility['can']>[0];
  subject: Parameters<AppAbility['can']>[1];
};

export const CheckPolicies = (...handlers: PolicyHandler[]) =>
  SetMetadata(CHECK_POLICIES_KEY, handlers);

export const RequireAbility = (
  action: RequireAbilityPayload['action'],
  subject: RequireAbilityPayload['subject'],
) =>
  SetMetadata(REQUIRE_ABILITY_KEY, {
    action,
    subject,
  } as RequireAbilityPayload);
