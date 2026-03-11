import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  seedDatabase,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

describe("POST /password/reset (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    await seedDatabase();
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should return 400 when token is invalid or expired", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/password/reset",
      payload: {
        token: "invalid-or-expired-token",
        password: "NewPassword@123",
        confirmPassword: "NewPassword@123",
      },
      headers: { "content-type": "application/json" },
    });

    expect(res.statusCode).toBe(400);
  });

  it("should return 400 when password and confirmPassword do not match", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/password/reset",
      payload: {
        token: "any-token",
        password: "NewPassword@123",
        confirmPassword: "DifferentPassword@123",
      },
      headers: { "content-type": "application/json" },
    });

    expect(res.statusCode).toBe(400);
  });
});
