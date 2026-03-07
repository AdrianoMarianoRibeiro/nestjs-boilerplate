import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createE2eApp,
  getJsonBody,
  type FastifyInstance,
} from "../../../../../test/helpers/e2e-app.helper";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";

interface HealthResponse {
  status: string;
  info: Record<string, { status: string }>;
}

describe("GET /health (e2e)", () => {
  let app: NestFastifyApplication;
  let fastify: FastifyInstance;

  beforeAll(async () => {
    ({ app, fastify } = await createE2eApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should return 200 with database and redis as up when all services are healthy", async () => {
    const res = await fastify.inject({
      method: "GET",
      url: "/health",
    });

    expect(res.statusCode).toBe(200);
    const body = getJsonBody<HealthResponse>(res);
    expect(body.status).toBe("ok");
    expect(body.info.database.status).toBe("up");
    expect(body.info.redis.status).toBe("up");
  });

  it("should return 200 without requiring an Authorization header", async () => {
    const res = await fastify.inject({
      method: "GET",
      url: "/health",
    });
    expect(res.statusCode).toBe(200);
  });
});
