import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { AppModule } from "./app.module";
import { EnvService } from "@/common/env/env.service";
import fastifyCookie from "@fastify/cookie";

function registerContentTypeHook(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();

  fastify.addHook("onRequest", (request, _reply, done) => {
    const contentType = request.headers["content-type"];

    if (!contentType && request.method !== "GET" && request.method !== "HEAD") {
      request.headers["content-type"] = "application/json";
    }

    done();
  });
}

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    {
      logger: ["error", "warn", "log"],
    },
  );

  await app.register(fastifyCookie);

  registerContentTypeHook(app);

  app.enableCors({
    origin: "*",
  });

  const configService = app.get(EnvService);
  const port = configService.get("APP_PORT");

  await app.listen(port, "0.0.0.0");

  console.log(`
    🚀 ADMIN EID running on http://localhost:${port}
    📚 Docs: http://localhost:${port}/api/docs
  `);
}
bootstrap().catch((err) => {
  console.error("Failed to start application", err);
  process.exit(1);
});
