import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private logger = new Logger("HTTP");

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<FastifyRequest & { __startTime?: number }>();
    const reply = ctx.getResponse<FastifyReply>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const ms = Date.now() - (request.__startTime ?? Date.now());

    const body =
      exception instanceof HttpException
        ? exception.getResponse()
        : { statusCode: status, message: "Internal server error" };

    const message =
      typeof body === "object" && body !== null && "message" in body
        ? (body as Record<string, unknown>).message
        : body;

    if (status === 500) {
      if (process.env.NODE_ENV === "production") {
        this.logger.error(
          `${request.method} ${request.url} → ${status} (${ms}ms) — internal server error`,
        );
      } else {
        this.logger.error(
          `${request.method} ${request.url} → ${status} (${ms}ms) — ${JSON.stringify(message)}`,
        );
        if (exception) this.logger.error(exception);
      }
    } else {
      this.logger.error(
        `${request.method} ${request.url} → ${status} (${ms}ms) — ${JSON.stringify(message)}`,
      );
    }

    return reply.status(status).send(body);
  }
}
