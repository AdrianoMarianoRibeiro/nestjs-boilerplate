import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { CaslAbilityFactory } from "./casl-ability.factory";
import { CHECK_POLICIES_KEY } from "./check-policies.decorator";
import { AppAbility, PolicyHandler } from "./casl.types";
import { IS_PUBLIC_KEY } from "../auth/public.decorator";

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private caslAbilityFactory: CaslAbilityFactory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const handlers = this.reflector.getAllAndOverride<PolicyHandler[]>(
      CHECK_POLICIES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!handlers?.length) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user?.sub) throw new UnauthorizedException();

    const ability = await this.caslAbilityFactory.createForUser(user.sub);

    const allowed = handlers.every((handler) =>
      this.execHandler(handler, ability),
    );

    if (!allowed) throw new ForbiddenException("Acesso negado.");

    return true;
  }

  private execHandler(handler: PolicyHandler, ability: AppAbility): boolean {
    if (typeof handler === "function") {
      return handler(ability);
    }

    return handler.handle(ability);
  }
}
