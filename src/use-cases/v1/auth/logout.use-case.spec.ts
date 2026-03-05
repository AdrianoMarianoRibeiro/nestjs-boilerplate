import { describe, it, expect, beforeEach, vi } from "vitest";
import { LogoutUseCase } from "./logout.use-case";
import { TokenBlacklistService } from "@/common/auth/token-blacklist.service";

function makeFakeBlacklist(): TokenBlacklistService {
  return {
    addToBlacklist: vi.fn().mockResolvedValue(undefined),
    isBlacklisted: vi.fn().mockResolvedValue(false),
  } as unknown as TokenBlacklistService;
}

describe("LogoutUseCase", () => {
  let sut: LogoutUseCase;
  let tokenBlacklist: TokenBlacklistService;

  beforeEach(() => {
    tokenBlacklist = makeFakeBlacklist();
    sut = new LogoutUseCase(tokenBlacklist);
  });

  it("should blacklist the access token on logout", async () => {
    await sut.execute({ accessToken: "access-token" });

    expect(tokenBlacklist.addToBlacklist).toHaveBeenCalledWith("access-token");
  });

  it("should also blacklist the refresh token when provided", async () => {
    await sut.execute({
      accessToken: "access-token",
      refreshToken: "refresh-token",
    });

    expect(tokenBlacklist.addToBlacklist).toHaveBeenCalledTimes(2);
    expect(tokenBlacklist.addToBlacklist).toHaveBeenCalledWith("access-token");
    expect(tokenBlacklist.addToBlacklist).toHaveBeenCalledWith("refresh-token");
  });

  it("should not call addToBlacklist for refresh token when it is not provided", async () => {
    await sut.execute({ accessToken: "access-token" });

    expect(tokenBlacklist.addToBlacklist).toHaveBeenCalledTimes(1);
  });
});
