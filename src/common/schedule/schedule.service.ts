import { Injectable, Logger } from "@nestjs/common";
import { Timeout } from "@nestjs/schedule";

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  @Timeout(5000) // 5 seconds after the app starts
  handleStartup() {
    this.logger.log("Scheduler started!");
  }
}
