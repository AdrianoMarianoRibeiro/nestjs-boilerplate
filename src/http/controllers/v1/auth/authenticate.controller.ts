import { Body, Controller, Post, Res, UsePipes } from "@nestjs/common";
import type { FastifyReply } from "fastify";
import {
  type AuthenticateBodySchema,
  authenticateValidationPipe,
} from "../../../schemas/authenticate.schema";
import { AuthenticateUseCase } from "@/use-cases/v1/auth/authenticate.use-case";
import { EnvService } from "@/common/env/env.service";
import { Public } from "@/common/auth/public.decorator";
import {
  AuthenticateControllerDocs,
  AuthenticateDocs,
} from "./authenticate.docs";

@AuthenticateControllerDocs()
@Controller("/sessions")
export class AuthenticateController {
  constructor(
    private env: EnvService,
    private authenticateUseCase: AuthenticateUseCase,
  ) {}

  @Post()
  @Public()
  @UsePipes(authenticateValidationPipe)
  @AuthenticateDocs()
  async handle(
    @Body() body: AuthenticateBodySchema,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const { email, password } = body;

    const { accessToken, refreshToken } =
      await this.authenticateUseCase.execute({ email, password });

    res.setCookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: this.env.get("NODE_ENV") === "production",
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    });

    return {
      accessToken,
    };
  }
}
