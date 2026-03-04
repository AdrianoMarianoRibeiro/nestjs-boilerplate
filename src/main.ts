import compress from '@fastify/compress';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import { HttpException, HttpStatus, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as net from 'node:net';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { BigIntInterceptor } from './common/interceptors/bigint.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { NormalizeEmptyStringsPipe } from './common/pipes/normalize-empty-strings.pipe';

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
  const isProduction = process.env.NODE_ENV === 'production';
  const isDevelopment = process.env.NODE_ENV === 'development';

  // Configurações otimizadas do Fastify para performance e segurança
  const fastifyAdapter = new FastifyAdapter({
    logger: isProduction
      ? {
          // Logger estruturado para produção (JSON)
          level: process.env.LOG_LEVEL || 'info',
          serializers: {
            req: (req: any) => ({
              method: req.method,
              url: req.url,
              ip: req.ip,
              userAgent: req.headers['user-agent'],
              requestId: req.id,
            }),
            res: (res: any) => ({
              statusCode: res.statusCode,
            }),
          },
          // Remover informações sensíveis dos logs
          redact: {
            paths: [
              'req.headers.authorization',
              'req.headers.cookie',
              'req.body.password',
              'req.body.token',
            ],
            remove: true,
          },
        }
      : {
          // Logger formatado para desenvolvimento (Pretty Print)
          level: process.env.LOG_LEVEL || 'debug',
          transport: {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'HH:MM:ss Z',
              ignore: 'pid,hostname',
              singleLine: false,
            },
          },
        },
    bodyLimit: 10 * 1024 * 1024, // Limite de 10MB para body de requisições
    requestIdLogLabel: 'reqId', // Label para request ID em logs
    trustProxy: true, // Confiar em proxy reverso (nginx, load balancer)
    ignoreTrailingSlash: true, // Ignorar trailing slash em rotas
    caseSensitive: false, // Rotas case-insensitive
    requestIdHeader: 'x-request-id', // Header customizado para request ID
    disableRequestLogging: false, // Habilitar logging de requisições
    connectionTimeout: 60000, // Timeout de conexão (60s)
    keepAliveTimeout: 72000, // Keep-alive timeout (72s)
    maxParamLength: 500, // Tamanho máximo de parâmetros de URL
  });

  // 1. Helmet - Segurança HTTP Headers (deve ser o primeiro)
  await fastifyAdapter.register(helmet as any, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Para Swagger UI
        imgSrc: ["'self'", 'data:', 'https:', 'http:', 'http://localhost:3335'],
      },
    },
    crossOriginEmbedderPolicy: false, // Desabilitar para Swagger funcionar
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
    crossOriginOpenerPolicy: false,
  });

  // 2. CORS - Configuração segura para produção
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
    : [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:5173',
        'http://localhost:8080',
        'http://localhost:8081',
        'http://localhost:8082',
      ];

  await fastifyAdapter.register(cors as any, {
    origin: isProduction
      ? allowedOrigins // Produção: apenas origens permitidas
      : true, // Desenvolvimento: todas as origens
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    maxAge: 86400, // Cache preflight por 24h
  });

  // 3. Compressão - Reduz tamanho das respostas (otimizada)
  await fastifyAdapter.register(compress as any, {
    global: true, // Aplicar compressão globalmente
    encodings: ['br', 'gzip', 'deflate'], // Priorizar Brotli, depois Gzip e Deflate
    threshold: 2048, // Comprimir respostas maiores que 2KB (otimizado)
    customTypes: /^text\/|application\/json|application\/javascript/, // Tipos MIME para comprimir
    // Não comprimir arquivos já comprimidos (imagens, vídeos, etc)
    removeContentLengthHeader: true,
  });

  // 4. Multipart - Upload de arquivos
  await fastifyAdapter.register(multipart as any, {
    attachFieldsToBody: false,
    limits: {
      fieldNameSize: 100, // Tamanho máximo do nome do campo
      fieldSize: 1024 * 1024, // 1MB para campos de texto
      fields: 10, // Máximo de campos
      fileSize: 5 * 1024 * 1024, // 5MB por arquivo
      files: 5, // Máximo 5 arquivos
      headerPairs: 2000, // Máximo de pares de headers
    },
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    fastifyAdapter,
    {
      bufferLogs: true, // Buffer logs durante inicialização
      abortOnError: false, // Não abortar em caso de erro
      snapshot: true, // Habilitar snapshot para debugging
    },
  );

  const configService = app.get(ConfigService);
  const apiPrefix = configService.get<string>('API_PREFIX') || 'api/v1';

  app.setGlobalPrefix(apiPrefix);

  // Configuração do Swagger usando @nestjs/swagger (apenas em desenvolvimento)
  if (isDevelopment) {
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
        configService.get<string>('BACKEND_URL_BASE') ||
          'http://localhost:3000',
        'Server',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        docExpansion: 'list',
        deepLinking: false,
        persistAuthorization: true,
        displayRequestDuration: true, // Mostrar duração das requisições
        filter: true, // Habilitar filtro de endpoints
        tryItOutEnabled: true, // Habilitar "Try it out" por padrão
      },
      customSiteTitle: 'API Loja de Roupas - Documentação',
    });
  }

  app.useGlobalFilters(new AllExceptionsFilter());

  // Global Validation Pipe com configurações otimizadas
  app.useGlobalPipes(
    new NormalizeEmptyStringsPipe(),
    new ValidationPipe({
      transform: true, // Transformar tipos automaticamente
      whitelist: true, // Remover propriedades não decoradas
      forbidNonWhitelisted: true, // Lançar erro se propriedades extras forem enviadas
      stopAtFirstError: false, // Retornar todos os erros de validação
      transformOptions: {
        enableImplicitConversion: true, // Conversão implícita de tipos
      },
      exceptionFactory: (errors) => {
        const buildErrorPath = (parentPath: string, property: string) => {
          if (!parentPath) {
            return property;
          }

          if (/^\d+$/.test(property)) {
            return `${parentPath}[${property}]`;
          }

          return `${parentPath}.${property}`;
        };

        const flattenErrors = (
          validationErrors: any[],
          parentPath = '',
        ): { property: string; message: string }[] => {
          const result: { property: string; message: string }[] = [];

          for (const error of validationErrors) {
            const propertyPath = buildErrorPath(parentPath, error.property);
            const constraints = error.constraints
              ? Object.values(error.constraints)
              : [];

            if (constraints.length > 0) {
              result.push({
                property: propertyPath,
                message: String(constraints[0]),
              });
            }

            if (Array.isArray(error.children) && error.children.length > 0) {
              result.push(...flattenErrors(error.children, propertyPath));
            }
          }

          return result;
        };

        const result = flattenErrors(errors);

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

  // Hook para remover header X-Powered-By e adicionar request timeout
  app
    .getHttpAdapter()
    .getInstance()
    .addHook('onRequest', async (request, reply) => {
      // Definir timeout por rota
      const uploadRoutes = [
        '/api/v1/products/upload',
        '/api/v1/customers/import',
      ];
      const isUploadRoute = uploadRoutes.some((route) =>
        request.url.startsWith(route),
      );

      const timeout = isUploadRoute
        ? configService.get<number>('UPLOAD_TIMEOUT', 600000) // 10 minutos para uploads
        : configService.get<number>('REQUEST_TIMEOUT', 60000); // 60 segundos padrão

      // Timer de timeout
      const timer = setTimeout(() => {
        if (!reply.sent) {
          reply.code(408).send({
            statusCode: 408,
            message: 'Request Timeout',
            error: `A requisição demorou mais que ${timeout / 1000} segundos`,
          });
        }
      }, timeout);

      // Limpar timer quando a requisição finalizar
      reply.raw.on('finish', () => clearTimeout(timer));
      reply.raw.on('close', () => clearTimeout(timer));
    });

  // Hook para remover header X-Powered-By
  app
    .getHttpAdapter()
    .getInstance()
    .addHook('onSend', async (request, reply) => {
      reply.removeHeader('X-Powered-By');
    });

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

  const environment = process.env.NODE_ENV || 'development';
  const securityFeatures = [
    '🔒 Helmet (Security Headers)',
    '🗜️  Compression (Brotli/Gzip)',
    '🚦 Rate Limiting (3 níveis)',
    '✅ CORS',
    '📝 Logger Estruturado (Pino)',
    '⏱️  Request Timeout',
    '✔️  Validação ENV',
  ];

  console.log(`
  ╔═══════════════════════════════════════════════════════════
  ║                                                           
  ║     🚀 API LOJA DE ROUPAS - Clean Architecture            
  ║                                                           
  ║     📡 Server: http://localhost:${port}/${apiPrefix}               
  ║     📚 Docs:   ${isDevelopment ? `http://localhost:${port}/docs` : 'Desabilitado (Produção)'.padEnd(37)}                 
  ║     🗄️  Database: PostgreSQL 17                            
  ║     🔐 Auth: JWT + RBAC                                   
  ║     📦 Storage: MinIO Object Storage                      
  ║     🌍 Environment: ${environment.toUpperCase().padEnd(28)}          
  ║                                                           
  ║     🛡️ Security & Performance:
  ║     ${securityFeatures.map((feature: string) => feature.padEnd(44)).join('     \n  ║     ')}     
  ║                                                           
  ╚═══════════════════════════════════════════════════════════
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

    // Definir timeout para forçar o shutdown se demorar muito
    const shutdownTimeout = setTimeout(() => {
      console.error('❌ Timeout: Forçando shutdown após 30 segundos');
      process.exit(1);
    }, 30000);

    try {
      // 1. Parar de aceitar novas conexões
      console.log('⏳ Fechando servidor HTTP...');
      await app.close();
      console.log('✅ Servidor HTTP fechado com sucesso');

      // 2. Limpar timeout
      clearTimeout(shutdownTimeout);

      console.log('✅ Graceful shutdown concluído com sucesso');
      process.exit(0);
    } catch (error) {
      console.error('❌ Erro durante o shutdown:', error);
      clearTimeout(shutdownTimeout);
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
