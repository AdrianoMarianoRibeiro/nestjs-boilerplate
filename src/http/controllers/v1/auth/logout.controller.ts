import { Controller, HttpCode, Post, Req, Res } from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import { LogoutUseCase } from "@/use-cases/v1/auth/logout.use-case";
import { LogoutControllerDocs, LogoutDocs } from "./logout.docs";

@LogoutControllerDocs()
@Controller("/sessions")
export class LogoutController {
  constructor(private readonly logoutUseCase: LogoutUseCase) {}

  @Post("/logout")
  @HttpCode(204)
  @LogoutDocs()
  async handle(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const accessToken = req.headers.authorization?.split(" ")[1];
    const refreshToken = (req.cookies as Record<string, string>)?.refreshToken;

    if (accessToken) {
      await this.logoutUseCase.execute({ accessToken, refreshToken });
    }

    res.clearCookie("refreshToken");
  }
}
