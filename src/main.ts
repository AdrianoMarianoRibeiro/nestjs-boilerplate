import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { BigIntInterceptor } from './common/interceptors/bigint.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  const configService = app.get(ConfigService);
  const apiPrefix = configService.get<string>('API_PREFIX') || 'api/v1';

  app.setGlobalPrefix(apiPrefix);
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalInterceptors(
    new BigIntInterceptor(),
    new TransformInterceptor(app.get(Reflector)),
  );

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port);

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║     🚀 API LOJA DE ROUPAS - Clean Architecture            ║
  ║                                                           ║
  ║     📡 Server: http://localhost:${port}/${apiPrefix}               ║
  ║     📚 Docs:   http://localhost:${port}/${apiPrefix}/docs          ║
  ║     🗄️  Database: PostgreSQL 17                            ║
  ║     🔐 Auth: JWT + RBAC                                   ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}
void bootstrap();
