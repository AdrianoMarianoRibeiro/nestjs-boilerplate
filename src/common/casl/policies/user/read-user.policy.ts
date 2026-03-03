import { Action } from "../../actions.enum";
import { AppAbility, IPolicyHandler } from "../../casl.types";

export class ReadUserPolicyHandler implements IPolicyHandler {
  handle(ability: AppAbility) {
    return ability.can(Action.Read, "User");
  }
}
