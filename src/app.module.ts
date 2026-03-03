import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { HttpModule } from "@/http/http.module";
import { AuthModule } from "@/common/auth/auth.module";
import { QueueModule } from "@/common/queue/queue.module";
import { MailModule } from "@/common/mail/mail.module";
import { SchedulerModule } from "./common/schedule/schedule.module";
import { EventsModule } from "./common/events/events.module";

@Module({
  imports: [
    EnvModule,
    AuthModule,
    HttpModule,
    QueueModule,
    MailModule,
    SchedulerModule,
    EventsModule,
  ],
})
export class AppModule {}
