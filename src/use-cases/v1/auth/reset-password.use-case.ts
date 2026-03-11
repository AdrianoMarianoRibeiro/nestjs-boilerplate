import { Injectable } from "@nestjs/common";
import { HashGenerator } from "@/common/cryptography/hash-generator";
import { UsersRepository } from "@/database/repositories/users.repository";
import { PasswordResetTokenStore } from "@/database/stores/password-reset-token.store";
import { InvalidOrExpiredResetTokenError } from "@/use-cases/errors/invalid-or-expired-reset-token.error";

interface ResetPasswordUseCaseRequest {
  token: string;
  password: string;
}

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private passwordResetTokenStore: PasswordResetTokenStore,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    token,
    password,
  }: ResetPasswordUseCaseRequest): Promise<void> {
    const userId = await this.passwordResetTokenStore.getUserId(token);

    if (!userId) {
      throw new InvalidOrExpiredResetTokenError();
    }

    const user = await this.usersRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new InvalidOrExpiredResetTokenError();
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    await this.usersRepository.updatePassword(userId, hashedPassword);
    await this.passwordResetTokenStore.delete(token);
  }
}
