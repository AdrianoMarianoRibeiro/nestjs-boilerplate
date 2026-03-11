import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { JwtService } from "@nestjs/jwt";
import { AppModule } from "./app.module";
import { EnvService } from "@/common/env/env.service";
import { TokenBlacklistService } from "@/common/auth/token-blacklist.service";
import fastifyCookie from "@fastify/cookie";

const UNAUTHORIZED = { statusCode: 401, message: "Unauthorized" };

function registerBullBoardAuth(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();
  const jwtService = app.get(JwtService);
  const tokenBlacklist = app.get(TokenBlacklistService);

  fastify.addHook("preHandler", async (request, reply) => {
    if (!request.url.startsWith("/queues")) return;

    const auth = request.headers.authorization;
    if (!auth?.startsWith("Bearer ")) {
      return reply.status(401).send(UNAUTHORIZED);
    }

    const token = auth.slice(7);
    try {
      const isBlacklisted = await tokenBlacklist.isBlacklisted(token);
      if (isBlacklisted) return reply.status(401).send(UNAUTHORIZED);

      const payload = await jwtService.verifyAsync<{ type?: string }>(token);
      if (payload.type !== "access") {
        return reply.status(401).send(UNAUTHORIZED);
      }
    } catch {
      return reply.status(401).send(UNAUTHORIZED);
    }
  });
}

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

const logger = new Logger("Bootstrap");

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
  registerBullBoardAuth(app);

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
  logger.error(`Failed to start application: ${String(err)}`);
  process.exit(1);
});
