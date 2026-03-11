import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  getJsonBody,
  login,
  seedDatabase,
  injectWithAuth,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

describe("GET /users (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    await seedDatabase();
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should return 200 with array when authenticated with read/User permission", async () => {
    const { accessToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    const res = await injectWithAuth(fastify, "GET", "/users", accessToken);

    expect(res.statusCode).toBe(200);
    const body = getJsonBody<unknown[]>(res);
    expect(Array.isArray(body)).toBe(true);
  });

  it("should return 401 when Authorization header is missing", async () => {
    const res = await fastify.inject({
      method: "GET",
      url: "/users",
    });

    expect(res.statusCode).toBe(401);
  });

  it("should return 403 when user has no read/User permission", async () => {
    const { accessToken } = await login(
      fastify,
      "financeiro@fabricainfo.com",
      "Financeiro@123456",
    );

    const res = await injectWithAuth(fastify, "GET", "/users", accessToken);

    expect(res.statusCode).toBe(403);
  });
});
