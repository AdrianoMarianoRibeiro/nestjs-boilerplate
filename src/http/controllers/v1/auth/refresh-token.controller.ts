import { Controller, HttpCode, Post, Req, Res } from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import { RefreshTokenUseCase } from "@/use-cases/v1/auth/refresh-token.use-case";
import { EnvService } from "@/common/env/env.service";
import { Public } from "@/common/auth/public.decorator";
import {
  RefreshTokenControllerDocs,
  RefreshTokenDocs,
} from "./refresh-token.docs";

@RefreshTokenControllerDocs()
@Controller("/sessions")
export class RefreshTokenController {
  constructor(
    private readonly env: EnvService,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
  ) {}

  @Post("/refresh")
  @HttpCode(200)
  @Public()
  @RefreshTokenDocs()
  async handle(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const refreshToken = (req.cookies as Record<string, string>)?.refreshToken;

    const { accessToken, refreshToken: newRefreshToken } =
      await this.refreshTokenUseCase.execute({ refreshToken });

    res.setCookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: this.env.get("NODE_ENV") === "production",
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    });

    return { accessToken };
  }
}
