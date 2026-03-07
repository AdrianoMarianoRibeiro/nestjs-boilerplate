import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { BullBoardModule } from "@bull-board/nestjs";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { EnvModule } from "../env/env.module";
import { EnvService } from "../env/env.service";
import { QUEUE_NAMES } from "./queue.constants";

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        connection: {
          host: env.get("REDIS_HOST"),
          port: env.get("REDIS_PORT"),
          password: env.get("REDIS_PASSWORD"),
          db: env.get("REDIS_DB"),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 1000,
          },
          removeOnComplete: 100,
          removeOnFail: 200,
        },
      }),
    }),
    BullModule.registerQueue({ name: QUEUE_NAMES.MAILS }),
    BullBoardModule.forFeature({
      name: QUEUE_NAMES.MAILS,
      adapter: BullMQAdapter,
    }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
