import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { EnvService } from "@/common/env/env.service";
import fastifyCookie from "@fastify/cookie";

function registerFastifyHooks(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();

  fastify.addHook("onRequest", (request, _reply, done) => {
    const contentType = request.headers["content-type"];
    const hasBody =
      parseInt(request.headers["content-length"] ?? "0") > 0 ||
      !!request.headers["transfer-encoding"];

    if (
      !contentType &&
      hasBody &&
      request.method !== "GET" &&
      request.method !== "HEAD"
    ) {
      request.headers["content-type"] = "application/json";
    }

    (request as unknown as Record<string, unknown>)["__startTime"] = Date.now();

    done();
  });
}

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    {
      logger: ["error", "warn", "log", "debug"],
    },
  );

  await app.register(fastifyCookie);

  registerFastifyHooks(app);

  const configService = app.get(EnvService);
  const port = configService.get("APP_PORT");
  const corsOrigin = configService.get("CORS_ORIGIN");

  app.enableCors({
    origin:
      corsOrigin === "*" ? "*" : corsOrigin.split(",").map((o) => o.trim()),
    credentials: corsOrigin !== "*",
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Admin EID")
    .setDescription("API de administração do sistema E-Identidade")
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document);

  await app.listen(port, "0.0.0.0");

  console.log(`
    🚀 ADMIN EID running on http://localhost:${port}
    📚 Docs: http://localhost:${port}/api/docs
    📋 Queues (Bull Board): http://localhost:${port}/queues
  `);
}
bootstrap().catch((err) => {
  console.error("Failed to start application", err);
  process.exit(1);
});
