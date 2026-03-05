import { Controller, Get } from "@nestjs/common";
import { CheckPolicies } from "@/common/casl/check-policies.decorator";
import { ReadUserPolicyHandler } from "@/common/casl/policies/user/read-user.policy";
import { ListUsersDocs, UsersDocs } from "./users.docs";

@UsersDocs()
@Controller("/users")
export class UsersController {
  @Get()
  @CheckPolicies(new ReadUserPolicyHandler())
  @ListUsersDocs()
  list() {
    return [];
  }
}
