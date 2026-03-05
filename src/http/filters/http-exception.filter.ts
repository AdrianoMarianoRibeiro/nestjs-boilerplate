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
  private readonly logger = new Logger("HTTP");

  catch(exception: unknown, host: ArgumentsHost) {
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

    this.logger.error(
      `${request.method} ${request.url} → ${status} (${ms}ms) — ${JSON.stringify(message)}`,
    );

    void reply.status(status).send(body);
  }
}
