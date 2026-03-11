import { Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { UserCreatedEvent, UserLoggedInEvent } from "../classes/user.events";

@Injectable()
export class UserListener {
  private readonly logger = new Logger(UserListener.name);

  @OnEvent("user.created")
  async handleUserCreated(event: UserCreatedEvent) {
    this.logger.log(`User created event received: ${JSON.stringify(event)}`);
  }

  @OnEvent("user.logged-in")
  async handleUserLoggedIn(event: UserLoggedInEvent) {
    this.logger.log(`User logged in event received: ${JSON.stringify(event)}`);
  }
}
