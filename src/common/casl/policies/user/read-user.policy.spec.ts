import { describe, it, expect, vi } from "vitest";
import { Action } from "../../actions.enum";
import { AppAbility } from "../../casl.types";
import { ReadUserPolicyHandler } from "./read-user.policy";

describe("ReadUserPolicyHandler", () => {
  const sut = new ReadUserPolicyHandler();

  it("should be able to return true when ability can Read User", () => {
    const ability = {
      can: vi.fn().mockReturnValue(true),
    } as unknown as AppAbility;

    expect(sut.handle(ability)).toBe(true);
    expect(ability.can).toHaveBeenCalledWith(Action.Read, "User");
  });

  it("should be able to return false when ability cannot Read User", () => {
    const ability = {
      can: vi.fn().mockReturnValue(false),
    } as unknown as AppAbility;

    expect(sut.handle(ability)).toBe(false);
  });
});
