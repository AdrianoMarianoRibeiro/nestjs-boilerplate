import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthCheckService {
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: process.memoryUsage(),
        rss: process.memoryUsage().rss,
        heapTotal: process.memoryUsage().heapTotal,
        heapUsed: process.memoryUsage().heapUsed,
        external: process.memoryUsage().external,
        arrayBuffers: process.memoryUsage().arrayBuffers,
      },
      version: process.env.npm_package_version || '1.0.0',
      node: process.version,
      platform: process.platform,
      arch: process.arch,
    };
  }

  ready() {
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
    };
  }

  live() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
    };
  }
}
