import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { HealthCheckService } from './health.service';
import { ApiHealthCheck } from '../../common/decorators/docs/swagger/health.swagger';

@ApiTags('health')
@Controller('health')
@Public() // Permite acesso público aos endpoints de health check
export class HealthController {
  constructor(private readonly healthCheckService: HealthCheckService) {}

  @Get()
  @ApiHealthCheck()
  check() {
    return this.healthCheckService.check();
  }

  @Get('ready')
  @ApiHealthCheck()
  ready() {
    return this.healthCheckService.ready();
  }

  @Get('live')
  @ApiHealthCheck()
  live() {
    return this.healthCheckService.live();
  }
}
