import { Module } from "@nestjs/common";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { UserListener } from "./listeners/user.listener";

@Module({
  imports: [
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: ".",
    }),
  ],
  providers: [UserListener],
})
export class EventsModule {}
