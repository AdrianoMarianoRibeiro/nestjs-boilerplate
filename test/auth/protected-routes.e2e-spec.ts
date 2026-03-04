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
import {
  registerContentTypeHook,
  getJsonBody,
  type SessionResponse,
} from "../helpers/e2e-app.helper";

type FastifyInstance = ReturnType<
  ReturnType<NestFastifyApplication["getHttpAdapter"]>["getInstance"]
>;

async function login(
  fastify: FastifyInstance,
  email: string,
  password: string,
): Promise<string> {
  const res = await fastify.inject({
    method: "POST",
    url: "/sessions",
    payload: { email, password },
    headers: { "content-type": "application/json" },
  });
  const body = getJsonBody<SessionResponse>(res);
  return body.accessToken;
}

describe("Protected routes (e2e)", () => {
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

  it("should return 401 when request has no token", async () => {
    const res = await fastify.inject({
      method: "GET",
      url: "/users",
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 401 when token is invalid", async () => {
    const res = await fastify.inject({
      method: "GET",
      url: "/users",
      headers: { authorization: "Bearer invalid-token" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 403 when token is valid but user has no permission", async () => {
    const accessToken = await login(
      fastify,
      "financeiro@fabricainfo.com",
      "Financeiro@123456",
    );
    const res = await fastify.inject({
      method: "GET",
      url: "/users",
      headers: { authorization: `Bearer ${accessToken}` },
    });
    expect(res.statusCode).toBe(403);
  });

  it("should return 200 when token is valid and user has permission", async () => {
    const accessToken = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );
    const res = await fastify.inject({
      method: "GET",
      url: "/users",
      headers: { authorization: `Bearer ${accessToken}` },
    });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.json())).toBe(true);
  });
});
