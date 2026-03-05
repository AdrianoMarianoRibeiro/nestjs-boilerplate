import { describe, it, expect, beforeEach, vi } from "vitest";
import { RefreshTokenUseCase } from "./refresh-token.use-case";
import { FakeEncrypter } from "test/cryptography/fake-encrypter";
import { makeFakeEnvService } from "test/env/fake-env.service";
import { TokenBlacklistService } from "@/common/auth/token-blacklist.service";
import { InvalidRefreshTokenError } from "../../errors/invalid-refresh-token.error";
import { EnvService } from "@/common/env/env.service";

function makeFakeBlacklist(blacklisted = false): TokenBlacklistService {
  return {
    addToBlacklist: vi.fn().mockResolvedValue(undefined),
    isBlacklisted: vi.fn().mockResolvedValue(blacklisted),
  } as unknown as TokenBlacklistService;
}

function makeValidRefreshToken(encrypter: FakeEncrypter): Promise<string> {
  return encrypter.encrypt(
    {
      sub: "550e8400-e29b-41d4-a716-446655440000",
      role: "admin",
      type: "refresh",
    },
    {},
  );
}

describe("RefreshTokenUseCase", () => {
  let sut: RefreshTokenUseCase;
  let encrypter: FakeEncrypter;
  let tokenBlacklist: TokenBlacklistService;

  beforeEach(() => {
    encrypter = new FakeEncrypter();
    tokenBlacklist = makeFakeBlacklist();
    sut = new RefreshTokenUseCase(
      makeFakeEnvService() as unknown as EnvService,
      encrypter,
      tokenBlacklist,
    );
  });

  it("should return new access and refresh tokens for a valid refresh token", async () => {
    const refreshToken = await makeValidRefreshToken(encrypter);

    const result = await sut.execute({ refreshToken });

    expect(result).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
    });

    const newAccessPayload = JSON.parse(result.accessToken);
    expect(newAccessPayload.type).toBe("access");
    expect(newAccessPayload.sub).toBe("550e8400-e29b-41d4-a716-446655440000");

    const newRefreshPayload = JSON.parse(result.refreshToken);
    expect(newRefreshPayload.type).toBe("refresh");
    expect(newRefreshPayload.sub).toBe("550e8400-e29b-41d4-a716-446655440000");
  });

  it("should blacklist the old refresh token after rotation", async () => {
    const refreshToken = await makeValidRefreshToken(encrypter);

    await sut.execute({ refreshToken });

    expect(tokenBlacklist.addToBlacklist).toHaveBeenCalledWith(refreshToken);
  });

  it("should throw InvalidRefreshTokenError when token type is 'access'", async () => {
    const accessToken = await encrypter.encrypt(
      {
        sub: "550e8400-e29b-41d4-a716-446655440000",
        role: "admin",
        type: "access",
      },
      {},
    );

    await expect(sut.execute({ refreshToken: accessToken })).rejects.toThrow(
      InvalidRefreshTokenError,
    );
  });

  it("should throw InvalidRefreshTokenError when token is blacklisted", async () => {
    const blacklistSut = new RefreshTokenUseCase(
      makeFakeEnvService() as unknown as EnvService,
      encrypter,
      makeFakeBlacklist(true),
    );
    const refreshToken = await makeValidRefreshToken(encrypter);

    await expect(blacklistSut.execute({ refreshToken })).rejects.toThrow(
      InvalidRefreshTokenError,
    );
  });

  it("should throw InvalidRefreshTokenError when token is not valid JSON (simulating verify failure)", async () => {
    await expect(
      sut.execute({ refreshToken: "not-a-valid-token" }),
    ).rejects.toThrow(InvalidRefreshTokenError);
  });
});
