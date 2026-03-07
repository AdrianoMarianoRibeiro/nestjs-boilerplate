import { describe, it, expect, vi } from "vitest";
import { CreateUserPolicyHandler } from "./create-user.policy";
import { Action } from "../../actions.enum";
import { AppAbility } from "../../casl.types";

describe("CreateUserPolicyHandler", () => {
  const sut = new CreateUserPolicyHandler();

  it("should be able to return true when ability can Create User", () => {
    const ability = {
      can: vi.fn().mockReturnValue(true),
    } as unknown as AppAbility;

    expect(sut.handle(ability)).toBe(true);
    expect(ability.can).toHaveBeenCalledWith(Action.Create, "User");
  });

  it("should be able to return false when ability cannot Create User", () => {
    const ability = {
      can: vi.fn().mockReturnValue(false),
    } as unknown as AppAbility;

    expect(sut.handle(ability)).toBe(false);
  });
});
