import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryUsersRepository } from "../../../../test/repositories/in-memory-users.repository";
import { InMemoryPasswordResetTokenStore } from "../../../../test/stores/in-memory-password-reset-token.store";
import { FakeHasher } from "test/cryptography/fake-hasher";
import { ResetPasswordUseCase } from "./reset-password.use-case";
import { makeUser } from "test/factories/make-user.factory";
import { InvalidOrExpiredResetTokenError } from "../../errors/invalid-or-expired-reset-token.error";
import { HashGenerator } from "@/common/cryptography/hash-generator";

describe("ResetPasswordUseCase", () => {
  let sut: ResetPasswordUseCase;
  let usersRepository: InMemoryUsersRepository;
  let passwordResetTokenStore: InMemoryPasswordResetTokenStore;
  let hasher: FakeHasher;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    passwordResetTokenStore = new InMemoryPasswordResetTokenStore();
    hasher = new FakeHasher();

    sut = new ResetPasswordUseCase(
      usersRepository,
      passwordResetTokenStore,
      hasher as unknown as HashGenerator,
    );
  });

  it("should throw InvalidOrExpiredResetTokenError when token is not stored", async () => {
    await expect(
      sut.execute({ token: "invalid-token", password: "newpassword123" }),
    ).rejects.toThrow(InvalidOrExpiredResetTokenError);
  });

  it("should throw InvalidOrExpiredResetTokenError when user not found or inactive", async () => {
    const userId = "user-id-123";
    await passwordResetTokenStore.set("valid-token", userId, 3600);
    const inactiveUser = makeUser({ id: userId, isActive: false });
    usersRepository.add(inactiveUser);

    await expect(
      sut.execute({ token: "valid-token", password: "newpassword123" }),
    ).rejects.toThrow(InvalidOrExpiredResetTokenError);
  });

  it("should update password and delete token when token is valid", async () => {
    const user = makeUser({ id: "user-1", email: "john@example.com" });
    usersRepository.add(user);
    const token = "valid-token-xyz";
    await passwordResetTokenStore.set(token, user.id, 3600);

    await sut.execute({
      token,
      password: "newpassword123",
    });

    await expect(passwordResetTokenStore.getUserId(token)).resolves.toBeNull();

    const updated = await usersRepository.findById(user.id);
    expect(updated?.password).toBe("newpassword123-hashed");
  });
});
