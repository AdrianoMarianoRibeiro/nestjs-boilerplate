import { Injectable } from "@nestjs/common";
import { RedisService } from "@/common/redis/redis.service";
import { PasswordResetTokenStore } from "../password-reset-token.store";

const KEY_PREFIX = "reset-password:";

@Injectable()
export class RedisPasswordResetTokenStore extends PasswordResetTokenStore {
  constructor(private readonly redis: RedisService) {
    super();
  }

  private key(token: string): string {
    return `${KEY_PREFIX}${token}`;
  }

  async set(token: string, userId: string, ttlSeconds: number): Promise<void> {
    await this.redis.set(this.key(token), userId, ttlSeconds);
  }

  async getUserId(token: string): Promise<string | null> {
    return this.redis.get(this.key(token));
  }

  async delete(token: string): Promise<void> {
    await this.redis.del(this.key(token));
  }
}
