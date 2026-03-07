import { Controller, HttpCode, Post, Body, UsePipes } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { ResetPasswordUseCase } from "@/use-cases/v1/auth/reset-password.use-case";
import { Public } from "@/common/auth/public.decorator";
import {
  type ResetPasswordBodySchema,
  resetPasswordValidationPipe,
} from "../../../schemas/reset-password.schema";
import {
  ResetPasswordControllerDocs,
  ResetPasswordDocs,
} from "./reset-password.docs";

@ResetPasswordControllerDocs()
@Controller("password")
export class ResetPasswordController {
  constructor(private resetPassword: ResetPasswordUseCase) {}

  @Post("reset")
  @HttpCode(204)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @UsePipes(resetPasswordValidationPipe)
  @ResetPasswordDocs()
  async handle(@Body() body: ResetPasswordBodySchema) {
    await this.resetPassword.execute({
      token: body.token,
      password: body.password,
    });
  }
}
