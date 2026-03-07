import { Controller, HttpCode, Post, Body, UsePipes } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { RequestPasswordResetUseCase } from "@/use-cases/v1/auth/request-password-reset.use-case";
import { Public } from "@/common/auth/public.decorator";
import {
  type ForgotPasswordBodySchema,
  forgotPasswordValidationPipe,
} from "../../../schemas/forgot-password.schema";
import {
  ForgotPasswordControllerDocs,
  ForgotPasswordDocs,
} from "./forgot-password.docs";

@ForgotPasswordControllerDocs()
@Controller("password")
export class ForgotPasswordController {
  constructor(private requestPasswordReset: RequestPasswordResetUseCase) {}

  @Post("forgot")
  @HttpCode(204)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @UsePipes(forgotPasswordValidationPipe)
  @ForgotPasswordDocs()
  async handle(@Body() body: ForgotPasswordBodySchema) {
    await this.requestPasswordReset.execute({ email: body.email });
  }
}
