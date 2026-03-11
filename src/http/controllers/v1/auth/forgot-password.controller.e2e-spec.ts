import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  seedDatabase,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

describe("POST /password/forgot (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    await seedDatabase();
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should return 204 when email exists", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/password/forgot",
      payload: { email: "admin@fabricainfo.com" },
      headers: { "content-type": "application/json" },
    });

    expect(res.statusCode).toBe(204);
  });

  it("should return 204 even when email does not exist (no user enumeration)", async () => {
    const res = await fastify.inject({
      method: "POST",
      url: "/password/forgot",
      payload: { email: "nonexistent@example.com" },
      headers: { "content-type": "application/json" },
    });

    expect(res.statusCode).toBe(204);
  });
});
