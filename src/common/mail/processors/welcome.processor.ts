import { QUEUE_NAMES } from "@/common/queue/queue.constants";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { MailService } from "../mail.service";
import { Job } from "bullmq";

export interface WelcomeProcessorJob {
  email: string;
  name: string;
}

@Processor(QUEUE_NAMES.MAILS)
export class WelcomeProcessor extends WorkerHost {
  constructor(private mailService: MailService) {
    super();
  }

  async process(job: Job<WelcomeProcessorJob>) {
    const { email, name } = job.data;

    await this.mailService.sendWelcome(email, name);
  }
}
