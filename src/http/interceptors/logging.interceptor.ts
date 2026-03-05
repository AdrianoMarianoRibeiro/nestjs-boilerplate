import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== "http") {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<{
      method: string;
      url: string;
      __startTime?: number;
    }>();
    const reply = context.switchToHttp().getResponse<{ statusCode: number }>();

    const { method, url } = request;

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - (request.__startTime ?? Date.now());
        this.logger.log(`${method} ${url} → ${reply.statusCode} (${ms}ms)`);
      }),
    );
  }
}
