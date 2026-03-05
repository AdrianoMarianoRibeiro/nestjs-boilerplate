import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { Encrypter } from "@/common/cryptography/encrypter";
import { TokenBlacklistService } from "@/common/auth/token-blacklist.service";
import { EnvService } from "@/common/env/env.service";
import { InvalidRefreshTokenError } from "../../errors/invalid-refresh-token.error";

const refreshTokenPayloadSchema = z.object({
  sub: z.uuid(),
  role: z.string(),
  type: z.literal("refresh"),
});

interface RefreshTokenUseCaseRequest {
  refreshToken: string;
}

interface RefreshTokenUseCaseResponse {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly env: EnvService,
    private readonly encrypter: Encrypter,
    private readonly tokenBlacklist: TokenBlacklistService,
  ) {}

  async execute({
    refreshToken,
  }: RefreshTokenUseCaseRequest): Promise<RefreshTokenUseCaseResponse> {
    let payload: z.infer<typeof refreshTokenPayloadSchema>;

    try {
      const raw = await this.encrypter.verify(refreshToken);
      payload = refreshTokenPayloadSchema.parse(raw);
    } catch {
      throw new InvalidRefreshTokenError();
    }

    const isBlacklisted = await this.tokenBlacklist.isBlacklisted(refreshToken);
    if (isBlacklisted) {
      throw new InvalidRefreshTokenError();
    }

    await this.tokenBlacklist.addToBlacklist(refreshToken);

    const tokenPayload = { sub: payload.sub, role: payload.role };

    const newAccessToken = await this.encrypter.encrypt(
      { ...tokenPayload, type: "access" },
      {
        expiresIn: this.env.get(
          "JWT_ACCESS_TOKEN_EXPIRES_IN",
        ) as `${number}${"s" | "m" | "h" | "d"}`,
      },
    );

    const newRefreshToken = await this.encrypter.encrypt(
      { ...tokenPayload, type: "refresh" },
      {
        expiresIn: this.env.get(
          "JWT_REFRESH_TOKEN_EXPIRES_IN",
        ) as `${number}${"s" | "m" | "h" | "d"}`,
      },
    );

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }
}
