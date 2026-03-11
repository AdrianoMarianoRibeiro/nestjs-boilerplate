import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import type { FastifyRequest, FastifyReply } from "fastify";
import fastifyCookie from "@fastify/cookie";
import { PrismaClient } from "@/database/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { AppModule } from "@/app.module";
import { seedPermissions } from "../../prisma/seeds/permissions.seed";
import { seedRoles } from "../../prisma/seeds/roles.seed";
import { seedUsers } from "../../prisma/seeds/users.seed";

export type FastifyInstance = ReturnType<
  ReturnType<NestFastifyApplication["getHttpAdapter"]>["getInstance"]
>;

export interface SessionResponse {
  accessToken: string;
}

export function registerContentTypeHook(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();
  fastify.addHook(
    "onRequest",
    (
      request: FastifyRequest,
      _reply: FastifyReply,
      done: (err?: Error) => void,
    ) => {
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
      done();
    },
  );
}

export function getJsonBody<T>(res: { json(): unknown }): T {
  return res.json() as T;
}

export function authHeaders(accessToken: string): Record<string, string> {
  return { authorization: `Bearer ${accessToken}` };
}

export function cookieHeaderForRefresh(
  refreshToken: string,
): Record<string, string> {
  return { cookie: `refreshToken=${refreshToken}` };
}

export function injectWithAuth(
  fastify: FastifyInstance,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  accessToken: string,
  options: { payload?: object } = {},
): Promise<{
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  json(): unknown;
}> {
  const hasPayload = options.payload !== undefined;
  return fastify.inject({
    method,
    url,
    headers: {
      ...(hasPayload && { "content-type": "application/json" }),
      ...authHeaders(accessToken),
    },
    ...(hasPayload && { payload: options.payload }),
  }) as Promise<{
    statusCode: number;
    headers: Record<string, string | string[] | undefined>;
    json(): unknown;
  }>;
}

export async function createE2eApp(): Promise<{
  app: NestFastifyApplication;
  fastify: FastifyInstance;
}> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    { logger: false },
  );
  await app.register(fastifyCookie);
  registerContentTypeHook(app);
  await app.init();
  return { app, fastify: app.getHttpAdapter().getInstance() };
}

export async function seedDatabase(): Promise<void> {
  const connectionString = process.env.DATABASE_URL ?? "";
  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });
  await seedPermissions(prisma);
  await seedRoles(prisma);
  await seedUsers(prisma);
  await prisma.$disconnect();
}

export async function login(
  fastify: FastifyInstance,
  email: string,
  password: string,
): Promise<{ accessToken: string; refreshToken: string }> {
  const res = await fastify.inject({
    method: "POST",
    url: "/sessions",
    payload: { email, password },
    headers: { "content-type": "application/json" },
  });
  const body = getJsonBody<SessionResponse>(res);
  const raw = res.headers["set-cookie"];
  const cookieHeader = Array.isArray(raw) ? raw.join("; ") : (raw ?? "");
  const refreshToken = cookieHeader.match(/refreshToken=([^;]+)/)?.[1] ?? "";
  return { accessToken: body.accessToken, refreshToken };
}
