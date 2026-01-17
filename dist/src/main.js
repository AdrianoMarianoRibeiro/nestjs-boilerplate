"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const platform_fastify_1 = require("@nestjs/platform-fastify");
const app_module_1 = require("./app.module");
const bigint_interceptor_1 = require("./common/interceptors/bigint.interceptor");
const transform_interceptor_1 = require("./common/interceptors/transform.interceptor");
const all_exceptions_filter_1 = require("./common/filters/all-exceptions.filter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, new platform_fastify_1.FastifyAdapter());
    const configService = app.get(config_1.ConfigService);
    const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
    app.setGlobalPrefix(apiPrefix);
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const config = new DocumentBuilder()
        .setTitle('API Loja de Roupas')
        .setDescription('Documentação da API do sistema de gerenciamento de loja de roupas')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document);
    app.useGlobalFilters(new all_exceptions_filter_1.AllExceptionsFilter());
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        stopAtFirstError: true,
        exceptionFactory: (errors) => {
            const result = errors.map((error) => ({
                property: error.property,
                message: Object.values(error.constraints || {})[0],
            }));
            return new common_1.HttpException({ message: result, error: 'Bad Request' }, common_1.HttpStatus.BAD_REQUEST);
        },
    }));
    app.useGlobalInterceptors(new bigint_interceptor_1.BigIntInterceptor(), new transform_interceptor_1.TransformInterceptor(app.get(core_1.Reflector)));
    const port = configService.get('PORT') || 3000;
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
//# sourceMappingURL=main.js.map