import { AuthenticateUseCase } from "@/use-cases/authenticate.use-case";
import { WrongCredentialsError } from "@/use-cases/errors/wrong-credentials.error";
import { EnvService } from "@/common/env/env.service";
import { Prisma } from "@/database/generated/prisma/client";
import { FakeEncrypter } from "../cryptography/fake-encrypter";
import { FakeHasher } from "../cryptography/fake-hasher";
import { InMemoryUsersRepository } from "../repositories/in-memory-users.repository";
import { describe, it, expect, beforeEach, vi } from "vitest";

type UserWithRole = Prisma.UserGetPayload<{ include: { role: true } }>;

function makeUser(overrides: Partial<UserWithRole> = {}): UserWithRole {
  return {
    id: "user-1",
    name: "John Doe",
    email: "john@example.com",
    password: "123456-hashed",
    isActive: true,
    roleId: "role-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    role: {
      id: "role-1",
      name: "Admin",
      slug: "admin",
      description: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    },
    ...overrides,
  };
}

describe("AuthenticateUseCase", () => {
  let sut: AuthenticateUseCase;
  let usersRepository: InMemoryUsersRepository;
  let env: EnvService;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    env = {
      get: vi.fn((key: string) => {
        if (key === "JWT_ACCESS_TOKEN_EXPIRES_IN") return "3600";
        if (key === "JWT_REFRESH_TOKEN_EXPIRES_IN") return "604800";
        return undefined;
      }),
    } as unknown as EnvService;
    sut = new AuthenticateUseCase(
      env,
      usersRepository,
      new FakeEncrypter(),
      new FakeHasher(),
    );
  });

  it("should authenticate user with valid email and password", async () => {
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

  it("should throw WrongCredentialsError when user is not found", async () => {
    await expect(
      sut.execute({
        email: "not-found@example.com",
        password: "123456",
      }),
    ).rejects.toThrow(WrongCredentialsError);
  });

  it("should throw WrongCredentialsError when password is invalid", async () => {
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
});
