import { Injectable } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { EnvService } from "@/common/env/env.service";
import { RedisService } from "@/common/redis/redis.service";
import { UsersRepository } from "@/database/repositories/users.repository";
import { ResetPasswordProducer } from "@/common/mail/producers/reset-password.producer";
import { RESET_PASSWORD_KEY_PREFIX } from "@/use-cases/constants/reset-password-key.constants";

interface RequestPasswordResetUseCaseRequest {
  email: string;
}

@Injectable()
export class RequestPasswordResetUseCase {
  constructor(
    private env: EnvService,
    private usersRepository: UsersRepository,
    private redis: RedisService,
    private resetPasswordProducer: ResetPasswordProducer,
  ) {}

  async execute({ email }: RequestPasswordResetUseCaseRequest): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) return;

    const token = randomBytes(32).toString("hex");
    const ttl = Number(this.env.get("PASSWORD_RESET_TOKEN_TTL")) || 3600;
    const key = `${RESET_PASSWORD_KEY_PREFIX}${token}`;

    await this.redis.set(key, user.id, ttl);

    const appUrl = this.env.get("APP_URL");
    const resetLink = `${appUrl}/reset-password?token=${token}`;

    await this.resetPasswordProducer.sendResetPassword(
      user.email,
      user.name,
      resetLink,
    );
  }
}
