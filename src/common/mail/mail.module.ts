import { Module } from "@nestjs/common";
import { QueueModule } from "../queue/queue.module";
import { MailService } from "./mail.service";
import { ResetPasswordProducer } from "./producers/reset-password.producer";
import { ResetPasswordProcessor } from "./processors/reset-password.processor";
import { EnvModule } from "../env/env.module";
import { WelcomeProducer } from "./producers/welcome.producer";
import { WelcomeProcessor } from "./processors/welcome.processor";

@Module({
  imports: [EnvModule, QueueModule],
  providers: [
    MailService,
    WelcomeProducer,
    WelcomeProcessor,
    ResetPasswordProducer,
    ResetPasswordProcessor,
  ],
  exports: [WelcomeProducer, ResetPasswordProducer],
})
export class MailModule {}
