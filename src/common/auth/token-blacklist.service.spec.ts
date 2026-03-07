import { describe, it, expect, beforeEach, vi } from "vitest";
import { TokenBlacklistService } from "./token-blacklist.service";
import { JwtService } from "@nestjs/jwt";
import { RedisService } from "@/common/redis/redis.service";

function makeJwtService(decoded: object | null = {}): JwtService {
  return {
    decode: vi.fn().mockReturnValue(decoded),
  } as unknown as JwtService;
}

function makeRedisService(): RedisService {
  return {
    set: vi.fn(),
    exists: vi.fn().mockResolvedValue(false),
  } as unknown as RedisService;
}

describe("TokenBlacklistService", () => {
  let sut: TokenBlacklistService;
  let jwtService: JwtService;
  let redisService: RedisService;

  beforeEach(() => {
    jwtService = makeJwtService();
    redisService = makeRedisService();
    sut = new TokenBlacklistService(jwtService, redisService);
  });

  describe("addToBlacklist", () => {
    it("should store the token in Redis with the remaining TTL", async () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      vi.mocked(jwtService.decode).mockReturnValue({ exp: futureExp });

      await sut.addToBlacklist("some-token");

      expect(jwtService.decode).toHaveBeenCalledWith("some-token");
      expect(redisService.set).toHaveBeenCalledWith(
        "token:blacklist:some-token",
        "1",
        expect.any(Number),
      );

      const ttlArg = vi.mocked(redisService.set).mock.calls[0][2] as number;

      expect(ttlArg).toBeGreaterThan(0);
      expect(ttlArg).toBeLessThanOrEqual(3600);
    });

    it("should not store the token when it is already expired", async () => {
      const pastExp = Math.floor(Date.now() / 1000) - 10;
      vi.mocked(jwtService.decode).mockReturnValue({ exp: pastExp });

      await sut.addToBlacklist("expired-token");

      expect(redisService.set).not.toHaveBeenCalled();
    });

    it("should not store the token when decoded payload has no exp", async () => {
      vi.mocked(jwtService.decode).mockReturnValue({ sub: "user-id" });

      await sut.addToBlacklist("no-exp-token");

      expect(redisService.set).not.toHaveBeenCalled();
    });

    it("should not store the token when decode returns null", async () => {
      vi.mocked(jwtService.decode).mockReturnValue(null);

      await sut.addToBlacklist("null-decode-token");

      expect(redisService.set).not.toHaveBeenCalled();
    });
  });

  describe("isBlacklisted", () => {
    it("should return true when token exists in Redis", async () => {
      vi.mocked(redisService.exists).mockResolvedValue(true);

      const result = await sut.isBlacklisted("blacklisted-token");

      expect(result).toBe(true);
      expect(redisService.exists).toHaveBeenCalledWith(
        "token:blacklist:blacklisted-token",
      );
    });

    it("should return false when token does not exist in Redis", async () => {
      vi.mocked(redisService.exists).mockResolvedValue(false);

      const result = await sut.isBlacklisted("clean-token");

      expect(result).toBe(false);
    });
  });
});
