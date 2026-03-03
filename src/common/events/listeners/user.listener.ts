import { Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { UserCreatedEvent, UserLoggedInEvent } from "../classes/user.events";

@Injectable()
export class UserListener {
  constructor() {}

  @OnEvent("user.created")
  async handleUserCreated(event: UserCreatedEvent) {
    console.log("User created event received", event);
  }

  @OnEvent("user.logged-in")
  async handleUserLoggedIn(event: UserLoggedInEvent) {
    console.log("User logged in event received", event);
  }
}
