import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { HttpException, HttpStatus, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { BigIntInterceptor } from './common/interceptors/bigint.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const fastifyAdapter = new FastifyAdapter();

  // Registrar CORS plugin antes de criar a aplicação
  await fastifyAdapter.register(cors as any, {
    origin: true, // Permite todas as origens (para desenvolvimento)
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  });

  // Registrar plugin multipart para upload de arquivos
  await fastifyAdapter.register(multipart as any, {
    attachFieldsToBody: false,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB por arquivo
      files: 5, // Máximo 5 arquivos
    },
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    fastifyAdapter,
  );

  const configService = app.get(ConfigService);
  const apiPrefix = configService.get<string>('API_PREFIX') || 'api/v1';

  app.setGlobalPrefix(apiPrefix);

  // Configuração do Swagger usando @nestjs/swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API LOJA DE ROUPAS')
    .setDescription(
      configService.get<string>('API_DESCRIPTION') ||
        'Documentação da API do sistema de gerenciamento de loja de roupas',
    )
    .setVersion(configService.get<string>('API_VERSION') || '1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Insira o token JWT',
        in: 'header',
      },
      'bearer',
    )
    .addServer(
      configService.get<string>('BACKEND_URL_BASE') || 'http://localhost:3000',
      'Server',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      docExpansion: 'list',
      deepLinking: false,
      persistAuthorization: true,
    },
  });

  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      exceptionFactory: (errors) => {
        const result = errors.map((error) => ({
          property: error.property,
          message: Object.values(error.constraints || {})[0],
        }));
        return new HttpException(
          { message: result, error: 'Bad Request' },
          HttpStatus.BAD_REQUEST,
        );
      },
    }),
  );
  app.useGlobalInterceptors(
    new BigIntInterceptor(),
    new TransformInterceptor(app.get(Reflector)),
  );

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port, '0.0.0.0'); // Escuta em todas as interfaces de rede

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║     🚀 API LOJA DE ROUPAS - Clean Architecture            ║
  ║                                                           ║
  ║     📡 Server: http://localhost:${port}/${apiPrefix}               ║
  ║     📚 Docs:   http://localhost:${port}/docs                 ║
  ║     🗄️  Database: PostgreSQL 17                            ║
  ║     🔐 Auth: JWT + RBAC                                   ║
  ║     📦 Storage: MinIO Object Storage                      ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}
void bootstrap();
