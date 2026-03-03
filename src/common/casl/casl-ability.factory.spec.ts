import { describe, it, expect, beforeEach, vi } from "vitest";
import { CaslAbilityFactory } from "./casl-ability.factory";
import { PrismaService } from "@/database/prisma.service";
import { Action } from "./actions.enum";

describe("CaslAbilityFactory", () => {
  let sut: CaslAbilityFactory;
  let prisma: PrismaService;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: vi.fn(),
      },
    } as unknown as PrismaService;
    sut = new CaslAbilityFactory(prisma);
  });

  it("should be able to return empty ability when user is null", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const ability = await sut.createForUser("user-1");

    expect(ability.can(Action.Create, "User")).toBe(false);
  });

  it("should be able to return empty ability when user is inactive", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      isActive: false,
      role: {
        permissions: [],
      },
    } as any);

    const ability = await sut.createForUser("user-1");

    expect(ability.can(Action.Create, "User")).toBe(false);
  });

  it("should be able to return ability with permissions from user role", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      isActive: true,
      role: {
        permissions: [
          {
            permission: { action: Action.Create, subject: "User" },
          },
          {
            permission: { action: Action.Read, subject: "Role" },
          },
        ],
      },
    } as any);

    const ability = await sut.createForUser("user-1");

    expect(ability.can(Action.Create, "User")).toBe(true);
    expect(ability.can(Action.Read, "Role")).toBe(true);
    expect(ability.can(Action.Delete, "User")).toBe(false);
  });
});
