import { Injectable } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { EnvService } from "@/common/env/env.service";
import { UsersRepository } from "@/database/repositories/users.repository";
import { PasswordResetTokenStore } from "@/database/stores/password-reset-token.store";
import { ResetPasswordProducer } from "@/common/mail/producers/reset-password.producer";

interface RequestPasswordResetUseCaseRequest {
  email: string;
}

@Injectable()
export class RequestPasswordResetUseCase {
  constructor(
    private env: EnvService,
    private usersRepository: UsersRepository,
    private passwordResetTokenStore: PasswordResetTokenStore,
    private resetPasswordProducer: ResetPasswordProducer,
  ) {}

  async execute({ email }: RequestPasswordResetUseCaseRequest): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) return;

    const token = randomBytes(32).toString("hex");
    const ttl = Number(this.env.get("PASSWORD_RESET_TOKEN_TTL")) || 3600;

    await this.passwordResetTokenStore.set(token, user.id, ttl);

    const appUrl = this.env.get("APP_URL");
    const resetLink = `${appUrl}/reset-password?token=${token}`;

    await this.resetPasswordProducer.sendResetPassword(
      user.email,
      user.name,
      resetLink,
    );
  }
}
