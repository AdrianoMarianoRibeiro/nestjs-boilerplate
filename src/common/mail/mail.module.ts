import { Module } from "@nestjs/common";
import { QueueModule } from "../queue/queue.module";
import { MailService } from "./mail.service";
import { WelcomeProducer } from "./producers/welcome.producer";
import { WelcomeProcessor } from "./processors/welcome.processor";
import { EnvModule } from "../env/env.module";

@Module({
  imports: [EnvModule, QueueModule],
  providers: [MailService, WelcomeProducer, WelcomeProcessor],
  exports: [WelcomeProducer],
})
export class MailModule {}
