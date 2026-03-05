import { QUEUE_NAMES } from "@/common/queue/queue.constants";
import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";

@Injectable()
export class WelcomeProducer {
  constructor(@InjectQueue(QUEUE_NAMES.MAILS) private readonly queue: Queue) {}

  async sendWelcome(email: string, name: string) {
    await this.queue.add("welcome", { email, name });
  }
}
