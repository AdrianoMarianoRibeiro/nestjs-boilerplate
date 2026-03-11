import { Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { FastifyRequest } from "fastify";
import { EnvService } from "@/common/env/env.service";
import { TokenBlacklistService } from "./token-blacklist.service";
import { z } from "zod";

const tokenPayloadSchema = z.object({
  sub: z.uuid(),
  role: z.string(),
  type: z.literal("access"),
});

export type UserPayload = z.infer<typeof tokenPayloadSchema>;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    env: EnvService,
    private readonly tokenBlacklist: TokenBlacklistService,
  ) {
    const publicKey = env.get("JWT_PUBLIC_KEY");

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: Buffer.from(publicKey, "base64"),
      algorithms: ["RS256"],
      passReqToCallback: true,
    });
  }

  async validate(req: FastifyRequest, payload: unknown) {
    try {
      const token = (req.headers.authorization ?? "").split(" ")[1];

      if (token) {
        const blacklisted = await this.tokenBlacklist.isBlacklisted(token);
        if (blacklisted) throw new UnauthorizedException();
      }

      return tokenPayloadSchema.parse(payload);
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
      this.logger.error(
        `Token payload validation failed: ${JSON.stringify(err)}`,
      );
      throw err;
    }
  }
}
