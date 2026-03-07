import { QUEUE_NAMES } from "@/common/queue/queue.constants";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { MailService } from "../mail.service";
import { Job } from "bullmq";

export interface ResetPasswordProcessorJob {
  email: string;
  name: string;
  resetLink: string;
}

@Processor(QUEUE_NAMES.MAILS)
export class ResetPasswordProcessor extends WorkerHost {
  constructor(private mailService: MailService) {
    super();
  }

  async process(job: Job<ResetPasswordProcessorJob>) {
    const { email, name, resetLink } = job.data;

    await this.mailService.sendResetPassword(email, name, resetLink);
  }
}
