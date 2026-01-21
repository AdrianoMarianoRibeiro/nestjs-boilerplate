import cors from '@fastify/cors';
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
  await fastifyAdapter.register(cors, {
    origin: true, // Permite todas as origens (para desenvolvimento)
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    fastifyAdapter,
  );

  const configService = app.get(ConfigService);
  const apiPrefix = configService.get<string>('API_PREFIX') || 'api/v1';

  app.setGlobalPrefix(apiPrefix);

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('API Loja de Roupas')
    .setDescription(
      'Documentação da API do sistema de gerenciamento de loja de roupas',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Insira o token JWT',
        in: 'header',
      },
      'bearer', // Este é o nome da configuração de segurança
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true, // Mantém o token após refresh da página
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
  ║     📚 Docs:   http://localhost:${port}/${apiPrefix}/docs          ║
  ║     🗄️  Database: PostgreSQL 17                            ║
  ║     🔐 Auth: JWT + RBAC                                   ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
}
void bootstrap();
