import { Controller, Get, UseGuards } from "@nestjs/common";
import { CheckPolicies } from "@/common/casl/check-policies.decorator";
import { PoliciesGuard } from "@/common/casl/policies.guard";
import { CreateUserPolicyHandler } from "@/common/casl/policies/create-user.policy";

@Controller("/users")
export class UsersController {
  @Get()
  @UseGuards(PoliciesGuard)
  @CheckPolicies(new CreateUserPolicyHandler())
  list() {
    return [];
  }
}
