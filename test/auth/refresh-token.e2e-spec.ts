import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  seedDatabase,
  login,
  getJsonBody,
  type FastifyInstance,
  type SessionResponse,
} from "../helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

describe("POST /sessions/refresh (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    await seedDatabase();
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should return 401 when refreshToken cookie is absent", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 401 when refreshToken is invalid", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
      cookies: { refreshToken: "not.a.valid.jwt" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 200 with new accessToken and set new refreshToken cookie", async () => {
    const { refreshToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
      cookies: { refreshToken },
    });

    expect(res.statusCode).toBe(200);
    const body = getJsonBody<SessionResponse>(res);
    expect(typeof body.accessToken).toBe("string");
    const raw = res.headers["set-cookie"];
    const setCookie = Array.isArray(raw) ? raw.join("; ") : (raw ?? "");
    expect(setCookie).toContain("refreshToken=");
    expect(setCookie).toContain("HttpOnly");
  });

  it("should return 401 when reusing a refreshToken after rotation (blacklisted)", async () => {
    const { refreshToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    // first use: rotates the token
    await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
      cookies: { refreshToken },
    });

    // second use with the same token: must be blacklisted
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
      cookies: { refreshToken },
    });

    expect(res.statusCode).toBe(401);
  });
});
