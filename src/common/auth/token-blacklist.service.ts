import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { RedisService } from "@/common/redis/redis.service";

@Injectable()
export class TokenBlacklistService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) {}

  private key(token: string): string {
    return `token:blacklist:${token}`;
  }

  async addToBlacklist(token: string): Promise<void> {
    const decoded = this.jwtService.decode(token);
    if (!decoded?.exp) return;

    const ttl = decoded.exp - Math.floor(Date.now() / 1000);
    if (ttl <= 0) return;

    await this.redisService.set(this.key(token), "1", ttl);
  }

  async isBlacklisted(token: string): Promise<boolean> {
    return this.redisService.exists(this.key(token));
  }
}
