import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  getJsonBody,
  seedDatabase,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

describe("POST /sessions (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    await seedDatabase();
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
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
    const body = getJsonBody<{ accessToken: string }>(res);
    expect(body.accessToken).toBeDefined();
    expect(typeof body.accessToken).toBe("string");
    const setCookie = res.headers["set-cookie"];
    expect(setCookie).toBeDefined();
    const cookieStr = Array.isArray(setCookie)
      ? setCookie.join("; ")
      : setCookie;
    expect(cookieStr).toMatch(/refreshToken=[^;]+/);
  });

  it("should return 401 when password is wrong", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: {
        email: "admin@fabricainfo.com",
        password: "WrongPassword",
      },
      headers: { "content-type": "application/json" },
    });

    expect(res.statusCode).toBe(401);
  });

  it("should return 401 when email does not exist", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: {
        email: "nonexistent@example.com",
        password: "AnyPassword",
      },
      headers: { "content-type": "application/json" },
    });

    expect(res.statusCode).toBe(401);
  });
});
