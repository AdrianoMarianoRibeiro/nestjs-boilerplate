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
import * as net from 'net';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { BigIntInterceptor } from './common/interceptors/bigint.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

/**
 * Verifica se uma porta está disponível
 */
async function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.listen(port, () => {
      server.once('close', () => resolve(true));
      server.close();
    });

    server.on('error', () => resolve(false));
  });
}

/**
 * Encontra uma porta disponível começando pela porta especificada
 */
async function findAvailablePort(startPort: number): Promise<number> {
  for (let port = startPort; port <= startPort + 10; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(
    `Nenhuma porta disponível entre ${startPort} e ${startPort + 10}`,
  );
}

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

  // Habilitar graceful shutdown
  app.enableShutdownHooks();

  const configPort = configService.get<number>('PORT') || 3000;

  // Verifica e encontra uma porta disponível
  let port: number;
  const isPortFree = await isPortAvailable(configPort);

  if (!isPortFree) {
    console.warn(
      `⚠️  Porta ${configPort} está ocupada, procurando por uma porta disponível...`,
    );
    port = await findAvailablePort(configPort);
    console.log(`✅ Porta disponível encontrada: ${port}`);
  } else {
    port = configPort;
  }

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

  // Handlers para graceful shutdown
  let isShuttingDown = false;

  const gracefulShutdown = async (signal: string): Promise<void> => {
    if (isShuttingDown) {
      console.log(`${signal} received again, forcing shutdown...`);
      process.exit(1);
    }

    isShuttingDown = true;
    console.log(`\n🔄 ${signal} received, iniciando graceful shutdown...`);

    try {
      // Parar de aceitar novas conexões
      await app.close();
      console.log('✅ Servidor fechado com sucesso');
      process.exit(0);
    } catch (error) {
      console.error('❌ Erro durante o shutdown:', error);
      process.exit(1);
    }
  };

  // Wrapper síncrono para os handlers de eventos
  const handleShutdown = (signal: string) => {
    // Não aguardamos a Promise para evitar o warning do ESLint
    // O processo vai terminar de qualquer forma via process.exit()
    void gracefulShutdown(signal);
  };

  const handleError = (signal: string) => (errorOrReason: unknown) => {
    console.error(`❌ ${signal}:`, errorOrReason);
    handleShutdown(signal);
  };

  // Registrar handlers para diferentes sinais
  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
  process.on('SIGUSR2', () => handleShutdown('SIGUSR2')); // Nodemon restart

  // Handlers para erros não capturados
  process.on('uncaughtException', handleError('UNCAUGHT_EXCEPTION'));
  process.on('unhandledRejection', handleError('UNHANDLED_REJECTION'));
}
void bootstrap();
