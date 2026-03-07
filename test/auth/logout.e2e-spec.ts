import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  seedDatabase,
  login,
  type FastifyInstance,
} from "../helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

describe("POST /sessions/logout (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    await seedDatabase();
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should return 401 when no Authorization header is provided", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/logout",
    });
    expect(res.statusCode).toBe(401);
  });

  it("should return 204 and clear the refreshToken cookie on valid token", async () => {
    const { accessToken, refreshToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/logout",
      headers: { authorization: `Bearer ${accessToken}` },
      cookies: { refreshToken },
    });

    expect(res.statusCode).toBe(204);
    const setCookie = res.headers["set-cookie"] as string;
    expect(setCookie).toContain("refreshToken=;");
  });

  it("should return 401 when reusing the accessToken after logout (blacklisted)", async () => {
    const { accessToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    await fastify.inject({
      method: "POST",
      url: "/sessions/logout",
      headers: { authorization: `Bearer ${accessToken}` },
    });

    const res = await fastify.inject({
      method: "GET",
      url: "/users",
      headers: { authorization: `Bearer ${accessToken}` },
    });

    expect(res.statusCode).toBe(401);
  });
});
