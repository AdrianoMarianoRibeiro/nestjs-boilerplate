import { Action } from "../../actions.enum";
import { AppAbility, IPolicyHandler } from "../../casl.types";

export class CreateUserPolicyHandler implements IPolicyHandler {
  handle(ability: AppAbility) {
    return ability.can(Action.Create, "User");
  }
}
