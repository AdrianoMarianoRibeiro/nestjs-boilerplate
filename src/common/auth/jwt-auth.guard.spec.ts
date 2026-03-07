import { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { IS_PUBLIC_KEY } from "./public.decorator";

describe("JwtAuthGuard", () => {
  let guard: JwtAuthGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: vi.fn(),
    } as unknown as Reflector;
    guard = new JwtAuthGuard(reflector);
  });

  it("should return true when route is public", () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue(true);

    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
    } as unknown as ExecutionContext;

    const result = guard.canActivate(context);

    expect(result).toBe(true);
    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
  });

  it("should delegate to super.canActivate when route is not public", () => {
    vi.mocked(reflector.getAllAndOverride).mockReturnValue(false);

    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: vi.fn(),
    } as unknown as ExecutionContext;
    const parentProto = Object.getPrototypeOf(JwtAuthGuard.prototype);
    const canActivateSpy = vi
      .spyOn(parentProto, "canActivate")
      .mockReturnValue(true as any);

    const result = guard.canActivate(context);

    expect(canActivateSpy).toHaveBeenCalledWith(context);
    expect(result).toBe(true);
    canActivateSpy.mockRestore();
  });
});
