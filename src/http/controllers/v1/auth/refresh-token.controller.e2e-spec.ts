import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  getJsonBody,
  login,
  seedDatabase,
  cookieHeaderForRefresh,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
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

  it("should return 200 with new accessToken and set new refreshToken cookie when cookie is valid", async () => {
    const { refreshToken } = await login(
      fastify,
      "admin@fabricainfo.com",
      "Admin@123456",
    );

    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
      headers: {
        ...cookieHeaderForRefresh(refreshToken),
      },
    });

    expect(res.statusCode).toBe(200);
    const body = getJsonBody<{ accessToken: string }>(res);
    expect(body.accessToken).toBeDefined();
    expect(typeof body.accessToken).toBe("string");
    const setCookie = res.headers["set-cookie"];
    expect(setCookie).toBeDefined();
  });

  it("should return 401 when refreshToken cookie is missing", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/sessions/refresh",
    });

    expect(res.statusCode).toBe(401);
  });
});
