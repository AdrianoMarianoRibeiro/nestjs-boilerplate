import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  seedDatabase,
  getJsonBody,
  type FastifyInstance,
  type SessionResponse,
} from "../helpers/e2e-app.helper";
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

  it("should return 400 when body is invalid", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: { email: "not-an-email", password: "" },
      headers: { "content-type": "application/json" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("should return 401 when credentials are wrong", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: { email: "admin@fabricainfo.com", password: "WrongPassword" },
      headers: { "content-type": "application/json" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 201 with accessToken and set refreshToken cookie on valid credentials", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload: { email: "admin@fabricainfo.com", password: "Admin@123456" },
      headers: { "content-type": "application/json" },
    });
    expect(res.statusCode).toBe(201);
    const body = getJsonBody<SessionResponse>(res);
    expect(typeof body.accessToken).toBe("string");
    const setCookie = res.headers["set-cookie"] as string;
    expect(setCookie).toContain("refreshToken=");
    expect(setCookie).toContain("HttpOnly");
  });

  it("should return 429 after exceeding the rate limit", async () => {
    const payload = { email: "admin@fabricainfo.com", password: "WrongPass" };
    const headers = { "content-type": "application/json" };

    for (let i = 0; i < 5; i++) {
      await fastify.inject({
        method: "POST",
        url: "/sessions",
        payload,
        headers,
      });
    }

    const res = await fastify.inject({
      method: "POST",
      url: "/sessions",
      payload,
      headers,
    });
    expect(res.statusCode).toBe(429);
  });
});
