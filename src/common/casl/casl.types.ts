import { MongoAbility } from "@casl/ability";
import { Action } from "./actions.enum";

export type AppSubjects = "User" | "Role" | "Permission" | "all";

export type AppAbility = MongoAbility<[Action, AppSubjects]>;

export interface IPolicyHandler {
  handle(ability: AppAbility): boolean;
}

type PolicyHandlerCallback = (ability: AppAbility) => boolean;

export type PolicyHandler = IPolicyHandler | PolicyHandlerCallback;
