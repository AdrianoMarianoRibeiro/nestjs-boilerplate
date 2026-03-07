import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { BullBoardModule } from "@bull-board/nestjs";
import { FastifyAdapter } from "@bull-board/fastify";
import { EnvModule } from "@/common/env/env.module";
import { HttpModule } from "@/http/http.module";
import { AuthModule } from "@/common/auth/auth.module";
import { QueueModule } from "@/common/queue/queue.module";
import { MailModule } from "@/common/mail/mail.module";
import { SchedulerModule } from "./common/schedule/schedule.module";
import { EventsModule } from "./common/events/events.module";
import { AuditInterceptor } from "./database/audit/audit.interceptor";
import { HttpExceptionFilter } from "@/http/filters/http-exception.filter";

@Module({
  imports: [
    BullBoardModule.forRoot({
      route: "/queues",
      adapter: FastifyAdapter,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 60,
      },
    ]),
    EnvModule,
    AuthModule,
    HttpModule,
    QueueModule,
    MailModule,
    SchedulerModule,
    EventsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
