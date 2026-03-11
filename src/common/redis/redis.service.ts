import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";
import { EnvService } from "../env/env.service";

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly redis: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(private env: EnvService) {
    this.redis = new Redis({
      host: this.env.get("REDIS_HOST"),
      port: this.env.get("REDIS_PORT"),
      password: this.env.get("REDIS_PASSWORD"),
      db: this.env.get("REDIS_DB"),
      retryStrategy: (times) => Math.min(times * 50, 2000),
      lazyConnect: false,
    });

    this.redis.on("connect", () => this.logger.log("Redis connected"));
    this.redis.on("error", (err) =>
      this.logger.error(`Redis error: ${String(err)}`),
    );
  }

  onModuleDestroy() {
    this.redis.quit();
  }

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.redis.set(key, value, "EX", ttlSeconds);
    } else {
      await this.redis.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async getJson<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);
    return value ? (JSON.parse(value) as T) : null;
  }

  async setJson<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSeconds);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.redis.exists(key)) === 1;
  }

  async incr(key: string): Promise<number> {
    return this.redis.incr(key);
  }

  async expire(key: string, seconds: number): Promise<void> {
    await this.redis.expire(key, seconds);
  }

  async keys(pattern: string): Promise<string[]> {
    return this.redis.keys(pattern);
  }

  async flushByPattern(pattern: string): Promise<void> {
    const keys = await this.keys(pattern);
    if (keys.length) await this.redis.del(...keys);
  }

  async ping(): Promise<string> {
    return this.redis.ping();
  }
}
