import { WrongCredentialsError } from "../../errors/wrong-credentials.error";
import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryUsersRepository } from "../../../../test/repositories/in-memory-users.repository";
import { FakeEncrypter } from "test/cryptography/fake-encrypter";
import { FakeHasher } from "test/cryptography/fake-hasher";
import { AuthenticateUseCase } from "./authenticate.use-case";
import { makeFakeEnvService } from "test/env/fake-env.service";
import { makeUser } from "test/factories/make-user.factory";
import { EnvService } from "@/common/env/env.service";

describe("AuthenticateUseCase", () => {
  let sut: AuthenticateUseCase;
  let usersRepository: InMemoryUsersRepository;
  let encrypter: FakeEncrypter;
  let hasher: FakeHasher;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    encrypter = new FakeEncrypter();
    hasher = new FakeHasher();

    sut = new AuthenticateUseCase(
      makeFakeEnvService() as unknown as EnvService,
      usersRepository,
      encrypter,
      hasher,
    );
  });

  it("should be able to authenticate user with valid email and password", async () => {
    const user = makeUser({
      email: "john@example.com",
      password: "123456-hashed",
    });
    usersRepository.add(user);

    const result = await sut.execute({
      email: "john@example.com",
      password: "123456",
    });

    expect(result).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
    });
    expect(result.accessToken).toBe(
      JSON.stringify({
        sub: user.id,
        role: "admin",
        type: "access",
      }),
    );
    expect(result.refreshToken).toBe(
      JSON.stringify({
        sub: user.id,
        role: "admin",
        type: "refresh",
      }),
    );
  });

  it("should be able to throw WrongCredentialsError when user is not found", async () => {
    await expect(
      sut.execute({
        email: "not-found@example.com",
        password: "123456",
      }),
    ).rejects.toThrow(WrongCredentialsError);
  });

  it("should be able to throw WrongCredentialsError when password is invalid", async () => {
    const user = makeUser({
      email: "john@example.com",
      password: "123456-hashed",
    });
    usersRepository.add(user);

    await expect(
      sut.execute({
        email: "john@example.com",
        password: "wrong-password",
      }),
    ).rejects.toThrow(WrongCredentialsError);
  });

  it("should be able to throw WrongCredentialsError when user is inactive", async () => {
    const user = makeUser({
      email: "john@example.com",
      password: "123456-hashed",
      isActive: false,
    });
    usersRepository.add(user);

    await expect(
      sut.execute({
        email: "john@example.com",
        password: "123456",
      }),
    ).rejects.toThrow(WrongCredentialsError);
  });
});
