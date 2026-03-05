import { Injectable, Logger } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { EnvService } from "@/common/env/env.service";
import { z } from "zod";

const tokenPayloadSchema = z.object({
  sub: z.uuid(),
  role: z.string(),
});

export type UserPayload = z.infer<typeof tokenPayloadSchema>;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(env: EnvService) {
    const publicKey = env.get("JWT_PUBLIC_KEY");

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: Buffer.from(publicKey, "base64"),
      algorithms: ["RS256"],
    });
  }

  async validate(payload: UserPayload) {
    this.logger.debug(`Token payload received: ${JSON.stringify(payload)}`);
    try {
      const result = tokenPayloadSchema.parse(payload);
      this.logger.debug(`Token validated successfully for sub: ${result.sub}`);
      return result;
    } catch (err) {
      this.logger.error(
        `Token payload validation failed: ${JSON.stringify(err)}`,
      );
      throw err;
    }
  }
}
