import { Controller, Get } from "@nestjs/common";
import { HealthCheck, HealthCheckService } from "@nestjs/terminus";
import { SkipThrottle } from "@nestjs/throttler";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Public } from "@/common/auth/public.decorator";
import { PrismaHealthIndicator } from "@/database/prisma.health-indicator";
import { RedisHealthIndicator } from "@/common/redis/redis.health-indicator";

@ApiTags("Health")
@SkipThrottle()
@Controller("/health")
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prismaHealth: PrismaHealthIndicator,
    private readonly redisHealth: RedisHealthIndicator,
  ) {}

  @Get()
  @Public()
  @HealthCheck()
  @ApiOperation({
    summary: "Verificação de saúde da aplicação",
    description: "Verifica conectividade com o banco de dados e o Redis.",
  })
  check() {
    return this.health.check([
      () => this.prismaHealth.isHealthy("database"),
      () => this.redisHealth.isHealthy("redis"),
    ]);
  }
}
