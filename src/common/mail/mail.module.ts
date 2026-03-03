import { Module } from "@nestjs/common";
import { QueueModule } from "../queue/queue.module";
import { MailService } from "./mail.service";
import { MailProducer } from "./mail.producer";
import { WelcomeProcessor } from "./processors/welcome.processor";
import { EnvModule } from "../env/env.module";

@Module({
  imports: [EnvModule, QueueModule],
  providers: [MailService, MailProducer, WelcomeProcessor],
  exports: [MailProducer],
})
export class MailModule {}
