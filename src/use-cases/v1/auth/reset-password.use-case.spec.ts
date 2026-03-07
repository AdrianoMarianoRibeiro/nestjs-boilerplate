import { describe, it, expect, beforeEach, vi } from "vitest";
import { InMemoryUsersRepository } from "../../../../test/repositories/in-memory-users.repository";
import { FakeHasher } from "test/cryptography/fake-hasher";
import { ResetPasswordUseCase } from "./reset-password.use-case";
import { makeUser } from "test/factories/make-user.factory";
import { InvalidOrExpiredResetTokenError } from "../../errors/invalid-or-expired-reset-token.error";
import { HashGenerator } from "@/common/cryptography/hash-generator";
import { RedisService } from "@/common/redis/redis.service";

const RESET_PASSWORD_KEY_PREFIX = "reset-password:";

describe("ResetPasswordUseCase", () => {
  let sut: ResetPasswordUseCase;
  let usersRepository: InMemoryUsersRepository;
  let hasher: FakeHasher;
  let redisGet: ReturnType<typeof import("vitest").vi.fn>;
  let redisDel: ReturnType<typeof import("vitest").vi.fn>;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    hasher = new FakeHasher();
    redisGet = vi.fn();
    redisDel = vi.fn();

    sut = new ResetPasswordUseCase(
      usersRepository,
      { get: redisGet, del: redisDel } as unknown as RedisService,
      hasher as unknown as HashGenerator,
    );
  });

  it("should throw InvalidOrExpiredResetTokenError when token is not in Redis", async () => {
    redisGet.mockResolvedValue(null);

    await expect(
      sut.execute({ token: "invalid-token", password: "newpassword123" }),
    ).rejects.toThrow(InvalidOrExpiredResetTokenError);

    expect(redisDel).not.toHaveBeenCalled();
  });

  it("should throw InvalidOrExpiredResetTokenError when user not found or inactive", async () => {
    const userId = "user-id-123";
    redisGet.mockResolvedValue(userId);
    const inactiveUser = makeUser({ id: userId, isActive: false });
    usersRepository.add(inactiveUser);

    await expect(
      sut.execute({ token: "valid-token", password: "newpassword123" }),
    ).rejects.toThrow(InvalidOrExpiredResetTokenError);

    expect(redisDel).not.toHaveBeenCalled();
  });

  it("should update password and delete token when token is valid", async () => {
    const user = makeUser({ id: "user-1", email: "john@example.com" });
    usersRepository.add(user);
    const token = "valid-token-xyz";
    redisGet.mockResolvedValue(user.id);

    await sut.execute({
      token,
      password: "newpassword123",
    });

    expect(redisGet).toHaveBeenCalledWith(
      `${RESET_PASSWORD_KEY_PREFIX}${token}`,
    );
    expect(redisDel).toHaveBeenCalledWith(
      `${RESET_PASSWORD_KEY_PREFIX}${token}`,
    );

    const updated = await usersRepository.findById(user.id);
    expect(updated?.password).toBe("newpassword123-hashed");
  });
});
