import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { PoliciesGuard } from "./policies.guard";
import { CaslAbilityFactory } from "./casl-ability.factory";
import { CHECK_POLICIES_KEY } from "./check-policies.decorator";
import { AppAbility, PolicyHandler } from "./casl.types";
import { CreateUserPolicyHandler } from "./policies/user/create-user.policy";
import { Action } from "./actions.enum";
import { IS_PUBLIC_KEY } from "../auth/public.decorator";

function createMockContext(overrides: { user?: { sub?: string } } = {}) {
  const request = { user: overrides.user };
  return {
    getHandler: vi.fn(),
    getClass: vi.fn(),
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe("PoliciesGuard", () => {
  let guard: PoliciesGuard;
  let reflector: Reflector;
  let caslAbilityFactory: CaslAbilityFactory;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: vi.fn((key: string) => {
        if (key === IS_PUBLIC_KEY) return false;
        return undefined;
      }),
    } as unknown as Reflector;
    caslAbilityFactory = {
      createForUser: vi.fn(),
    } as unknown as CaslAbilityFactory;
    guard = new PoliciesGuard(reflector, caslAbilityFactory);
  });

  it("should be able to return true when no handlers are defined", async () => {
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY
        ? false
        : key === CHECK_POLICIES_KEY
          ? []
          : undefined,
    );
    const context = createMockContext({ user: { sub: "user-1" } });
    vi.mocked(caslAbilityFactory.createForUser).mockResolvedValue(
      {} as AppAbility,
    );

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
    expect(caslAbilityFactory.createForUser).not.toHaveBeenCalled();
  });

  it("should be able to return true when handlers is undefined", async () => {
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY ? false : undefined,
    );
    const context = createMockContext({ user: { sub: "user-1" } });
    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it("should be able to throw UnauthorizedException when user has no sub", async () => {
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY
        ? false
        : key === CHECK_POLICIES_KEY
          ? [(ability: AppAbility) => ability.can(Action.Create, "User")]
          : undefined,
    );
    const context = createMockContext({ user: {} });

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("should be able to throw UnauthorizedException when user is missing", async () => {
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY
        ? false
        : key === CHECK_POLICIES_KEY
          ? [(ability: AppAbility) => true]
          : undefined,
    );
    const context = createMockContext({});

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("should be able to throw ForbiddenException when ability does not allow", async () => {
    const ability = {
      can: vi.fn().mockReturnValue(false),
    } as unknown as AppAbility;
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY
        ? false
        : key === CHECK_POLICIES_KEY
          ? [new CreateUserPolicyHandler()]
          : undefined,
    );
    vi.mocked(caslAbilityFactory.createForUser).mockResolvedValue(ability);
    const context = createMockContext({ user: { sub: "user-1" } });

    await expect(guard.canActivate(context)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(guard.canActivate(context)).rejects.toThrow("Acesso negado.");
  });

  it("should be able to return true when all handlers allow (class handler)", async () => {
    const ability = {
      can: vi.fn().mockReturnValue(true),
    } as unknown as AppAbility;
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY
        ? false
        : key === CHECK_POLICIES_KEY
          ? [new CreateUserPolicyHandler()]
          : undefined,
    );
    vi.mocked(caslAbilityFactory.createForUser).mockResolvedValue(ability);
    const context = createMockContext({ user: { sub: "user-1" } });

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
    expect(caslAbilityFactory.createForUser).toHaveBeenCalledWith("user-1");
  });

  it("should be able to return true when all handlers allow (function handler)", async () => {
    const ability = {
      can: vi.fn().mockReturnValue(true),
    } as unknown as AppAbility;
    const handler: PolicyHandler = (a: AppAbility) =>
      a.can(Action.Read, "User");
    vi.mocked(reflector.getAllAndOverride).mockImplementation((key: string) =>
      key === IS_PUBLIC_KEY
        ? false
        : key === CHECK_POLICIES_KEY
          ? [handler]
          : undefined,
    );
    vi.mocked(caslAbilityFactory.createForUser).mockResolvedValue(ability);
    const context = createMockContext({ user: { sub: "user-1" } });

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });
});
