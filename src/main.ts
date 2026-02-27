import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { AppModule } from "./app.module";
import { EnvService } from "@/common/env/env.service";
import fastifyCookie from "@fastify/cookie";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  await app.register(fastifyCookie);

  app.enableCors({
    origin: "*",
  });

  const configService = app.get(EnvService);
  const port = configService.get("APP_PORT");

  await app.listen(port, "0.0.0.0");
}
bootstrap();
