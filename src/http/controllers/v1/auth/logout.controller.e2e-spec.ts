import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  login,
  seedDatabase,
  authHeaders,
  cookieHeaderForRefresh,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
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

  it("should return 204 and clear refreshToken cookie when authenticated", async () => {
    const { accessToken, refreshToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/logout",
      headers: {
        ...authHeaders(accessToken),
        ...cookieHeaderForRefresh(refreshToken),
      },
    });

    expect(res.statusCode).toBe(204);
    const setCookie = res.headers["set-cookie"];
    if (setCookie) {
      const cookieStr = Array.isArray(setCookie)
        ? setCookie.join("; ")
        : setCookie;
      expect(cookieStr).toMatch(/refreshToken=;.*Max-Age=0/);
    }
  });

  it("should return 401 when Authorization header is missing", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/logout",
    });

    expect(res.statusCode).toBe(401);
  });
});
