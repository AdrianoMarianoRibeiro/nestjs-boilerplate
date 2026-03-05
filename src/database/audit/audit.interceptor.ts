import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { auditStorage } from "./audit.context";

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== "http") {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<{
      user?: { id?: string; sub?: string };
      headers: Record<string, string | string[] | undefined>;
      ip?: string;
    }>();

    const user = request.user;
    const userId = user?.id ?? user?.sub;

    const forwarded = request.headers["x-forwarded-for"];
    const userIp =
      (Array.isArray(forwarded) ? forwarded[0] : forwarded)
        ?.split(",")[0]
        ?.trim() ??
      request.ip ??
      undefined;

    const rawUserAgent = request.headers["user-agent"];
    const userAgent = Array.isArray(rawUserAgent)
      ? rawUserAgent[0]
      : rawUserAgent;

    return new Observable((subscriber) => {
      auditStorage.run({ userId, userIp, userAgent }, () => {
        next.handle().subscribe(subscriber);
      });
    });
  }
}
