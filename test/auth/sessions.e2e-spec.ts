import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { AppModule } from "@/app.module";
import fastifyCookie from "@fastify/cookie";
import { PrismaClient } from "@/database/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedPermissions } from "../../prisma/seeds/permissions.seed";
import { seedRoles } from "../../prisma/seeds/roles.seed";
import { seedUsers } from "../../prisma/seeds/users.seed";

function registerContentTypeHook(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();
  fastify.addHook(
    "onRequest",
    (request: any, _reply: any, done: () => void) => {
      const contentType = request.headers["content-type"];
      if (
        !contentType &&
        request.method !== "GET" &&
        request.method !== "HEAD"
      ) {
        request.headers["content-type"] = "application/json";
      }
      done();
    },
  );
}

describe("POST /sessions (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: ReturnType<
    ReturnType<NestFastifyApplication["getHttpAdapter"]>["getInstance"]
  >;

  beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL ?? "";
    const adapter = new PrismaPg({ connectionString });
    const prisma = new PrismaClient({ adapter });
    await seedPermissions(prisma);
    await seedRoles(prisma);
    await seedUsers(prisma);
    await prisma.$disconnect();

    app = await NestFactory.create<NestFastifyApplication>(
      AppModule,
      new FastifyAdapter(),
      { logger: false },
    );
    await app.register(fastifyCookie);
    registerContentTypeHook(app);
    await app.init();
    fastify = app.getHttpAdapter().getInstance();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should be able to return 400 when body is invalid", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: { email: "not-an-email", password: "" },
      headers: { "content-type": "application/json" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("should be able to return 401 when credentials are wrong", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: {
        email: "admin@fabricainfo.com",
        password: "WrongPassword123",
      },
      headers: { "content-type": "application/json" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 201 with accessToken and set refreshToken cookie when credentials are valid", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: {
        email: "admin@fabricainfo.com",
        password: "Admin@123456",
      },
      headers: { "content-type": "application/json" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body).toHaveProperty("accessToken");
    expect(typeof body.accessToken).toBe("string");
    const setCookie = res.headers["set-cookie"];
    expect(setCookie).toBeDefined();
    expect(setCookie).toContain("refreshToken=");
  });
});
