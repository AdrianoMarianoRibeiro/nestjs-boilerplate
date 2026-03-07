import { Injectable } from "@nestjs/common";
import { HashGenerator } from "@/common/cryptography/hash-generator";
import { RedisService } from "@/common/redis/redis.service";
import { UsersRepository } from "@/database/repositories/users.repository";
import { InvalidOrExpiredResetTokenError } from "@/use-cases/errors/invalid-or-expired-reset-token.error";
import { RESET_PASSWORD_KEY_PREFIX } from "@/use-cases/constants/reset-password-key.constants";

interface ResetPasswordUseCaseRequest {
  token: string;
  password: string;
}

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private redis: RedisService,
    private hashGenerator: HashGenerator,
  ) {}

  async execute({
    token,
    password,
  }: ResetPasswordUseCaseRequest): Promise<void> {
    const key = `${RESET_PASSWORD_KEY_PREFIX}${token}`;
    const userId = await this.redis.get(key);

    if (!userId) {
      throw new InvalidOrExpiredResetTokenError();
    }

    const user = await this.usersRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new InvalidOrExpiredResetTokenError();
    }

    const hashedPassword = await this.hashGenerator.hash(password);

    await this.usersRepository.updatePassword(userId, hashedPassword);
    await this.redis.del(key);
  }
}
