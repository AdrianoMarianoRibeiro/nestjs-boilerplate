import { describe, it, expect, beforeEach, vi } from "vitest";
import { Logger } from "@nestjs/common";
import { JwtStrategy } from "./jwt.strategy";
import { makeFakeEnvService } from "../../../test/env/fake-env.service";
import { TokenBlacklistService } from "./token-blacklist.service";

function makeFakeBlacklist(blacklisted = false): TokenBlacklistService {
  return {
    addToBlacklist: vi.fn(),
    isBlacklisted: vi.fn().mockResolvedValue(blacklisted),
  } as unknown as TokenBlacklistService;
}

function makeRequest(authorization?: string) {
  return { headers: { authorization } } as any;
}

describe("JwtStrategy", () => {
  let sut: JwtStrategy;

  beforeEach(() => {
    vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined);

    const env = makeFakeEnvService({
      JWT_PUBLIC_KEY: Buffer.from("public-key-content").toString("base64"),
    });
    sut = new JwtStrategy(env as any, makeFakeBlacklist());
  });

  it("should return parsed payload when token is valid and not blacklisted", async () => {
    const payload = {
      sub: "550e8400-e29b-41d4-a716-446655440000",
      role: "admin",
      type: "access",
    };
    const result = await sut.validate(
      makeRequest("Bearer some-token"),
      payload as any,
    );
    expect(result).toEqual(payload);
  });

  it("should throw when payload has invalid sub (not a uuid)", async () => {
    const payload = { sub: "not-a-uuid", role: "admin", type: "access" };
    await expect(
      sut.validate(makeRequest("Bearer some-token"), payload as any),
    ).rejects.toThrow();
  });

  it("should throw when payload is missing required fields", async () => {
    await expect(
      sut.validate(makeRequest("Bearer some-token"), {} as any),
    ).rejects.toThrow();
  });

  it("should throw when token has type 'refresh' (only access tokens allowed)", async () => {
    const payload = {
      sub: "550e8400-e29b-41d4-a716-446655440000",
      role: "admin",
      type: "refresh",
    };
    await expect(
      sut.validate(makeRequest("Bearer refresh-token"), payload as any),
    ).rejects.toThrow();
  });

  it("should throw UnauthorizedException when token is blacklisted", async () => {
    const env = makeFakeEnvService({
      JWT_PUBLIC_KEY: Buffer.from("public-key-content").toString("base64"),
    });
    const strategy = new JwtStrategy(env as any, makeFakeBlacklist(true));
    const payload = {
      sub: "550e8400-e29b-41d4-a716-446655440000",
      role: "admin",
      type: "access",
    };

    await expect(
      strategy.validate(
        makeRequest("Bearer blacklisted-token"),
        payload as any,
      ),
    ).rejects.toThrow();
  });
});
