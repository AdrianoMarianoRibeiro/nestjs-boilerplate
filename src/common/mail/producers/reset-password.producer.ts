import { QUEUE_NAMES } from "@/common/queue/queue.constants";
import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";

@Injectable()
export class ResetPasswordProducer {
  constructor(@InjectQueue(QUEUE_NAMES.MAILS) private readonly queue: Queue) {}

  async sendResetPassword(email: string, name: string, resetLink: string) {
    await this.queue.add("reset-password", { email, name, resetLink });
  }
}
