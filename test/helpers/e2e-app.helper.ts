import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { FastifyRequest, FastifyReply } from "fastify";

export function registerContentTypeHook(app: NestFastifyApplication) {
  const fastify = app.getHttpAdapter().getInstance();
  fastify.addHook(
    "onRequest",
    (
      request: FastifyRequest,
      _reply: FastifyReply,
      done: (err?: Error) => void,
    ) => {
      const contentType = request.headers["content-type"];
      if (
        !contentType &&
        request.method !== "GET" &&
        request.method !== "HEAD"
      ) {
        request.headers["content-type"] = "application/json";
      }
      done();
    },
  );
}

export interface SessionResponse {
  accessToken: string;
}

export function getJsonBody<T>(res: { json(): unknown }): T {
  return res.json() as T;
}
