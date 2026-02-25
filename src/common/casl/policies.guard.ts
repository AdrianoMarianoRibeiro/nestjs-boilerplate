import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserPayload } from '@/common/auth/jwt.strategy';
import { CaslAbilityFactory } from './casl-ability.factory';
import {
  CHECK_POLICIES_KEY,
  REQUIRE_ABILITY_KEY,
  type PolicyHandler,
  type RequireAbilityPayload,
} from './decorators';

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private caslAbilityFactory: CaslAbilityFactory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{ user?: UserPayload }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not found on request');
    }

    const ability = await this.caslAbilityFactory.createForUser(user);

    const checkHandlers = this.reflector.get<PolicyHandler[] | undefined>(
      CHECK_POLICIES_KEY,
      context.getHandler(),
    );
    if (checkHandlers?.length) {
      const allowed = checkHandlers.every((handler) => handler(ability, user));
      if (!allowed) {
        throw new ForbiddenException('Insufficient permissions');
      }
      return true;
    }

    const requireAbility = this.reflector.get<
      RequireAbilityPayload | undefined
    >(REQUIRE_ABILITY_KEY, context.getHandler());
    if (requireAbility) {
      const { action, subject } = requireAbility;
      const allowed = ability.can(action, subject);
      if (!allowed) {
        throw new ForbiddenException('Insufficient permissions');
      }
      return true;
    }

    return true;
  }
}
