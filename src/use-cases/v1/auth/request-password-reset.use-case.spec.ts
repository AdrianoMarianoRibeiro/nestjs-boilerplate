import { describe, it, expect, beforeEach, vi } from "vitest";
import { InMemoryUsersRepository } from "../../../../test/repositories/in-memory-users.repository";
import { RequestPasswordResetUseCase } from "./request-password-reset.use-case";
import { makeFakeEnvService } from "test/env/fake-env.service";
import { makeUser } from "test/factories/make-user.factory";
import { EnvService } from "@/common/env/env.service";
import { RedisService } from "@/common/redis/redis.service";
import { ResetPasswordProducer } from "@/common/mail/producers/reset-password.producer";

describe("RequestPasswordResetUseCase", () => {
  let sut: RequestPasswordResetUseCase;
  let usersRepository: InMemoryUsersRepository;
  let redisSet: ReturnType<typeof vi.fn>;
  let resetPasswordProducerSend: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    redisSet = vi.fn();
    resetPasswordProducerSend = vi.fn();

    sut = new RequestPasswordResetUseCase(
      makeFakeEnvService({
        APP_URL: "https://app.example.com",
        PASSWORD_RESET_TOKEN_TTL: "3600",
      }) as unknown as EnvService,
      usersRepository,
      { set: redisSet } as unknown as RedisService,
      {
        sendResetPassword: resetPasswordProducerSend,
      } as unknown as ResetPasswordProducer,
    );
  });

  it("should do nothing when user is not found", async () => {
    await sut.execute({ email: "not-found@example.com" });

    expect(redisSet).not.toHaveBeenCalled();
    expect(resetPasswordProducerSend).not.toHaveBeenCalled();
  });

  it("should store token in Redis and enqueue email when user exists", async () => {
    const user = makeUser({ email: "john@example.com", name: "John" });
    usersRepository.add(user);

    await sut.execute({ email: "john@example.com" });

    expect(redisSet).toHaveBeenCalledTimes(1);
    const [key, value, ttl] = redisSet.mock.calls[0];
    expect(key).toMatch(/^reset-password:[a-f0-9]{64}$/);
    expect(value).toBe(user.id);
    expect(ttl).toBe(3600);

    expect(resetPasswordProducerSend).toHaveBeenCalledTimes(1);
    const [email, name, resetLink] = resetPasswordProducerSend.mock.calls[0];
    expect(email).toBe("john@example.com");
    expect(name).toBe("John");
    expect(resetLink).toContain(
      "https://app.example.com/reset-password?token=",
    );
    expect(resetLink).toContain(key.replace("reset-password:", ""));
  });
});
