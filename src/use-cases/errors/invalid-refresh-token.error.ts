import { UnauthorizedException } from "@nestjs/common";

export class InvalidRefreshTokenError extends UnauthorizedException {
  constructor() {
    super("Refresh token is invalid or has expired.");
  }
}
